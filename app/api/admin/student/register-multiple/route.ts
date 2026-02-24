import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { Student } from "@prisma/client";
import { z } from "zod";
import { addressSchema, clanSchema, guarantorSchema, attachmentFieldsSchema } from "@/app/validationSchema/sharedRegistration";

const studentItemSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    gender: z.string().min(1, "Gender is required"),
    address: z.string().min(1, "Address is required"),
    admissionDate: z.string().min(1, "Admission date is required"),
    phone: z.string().optional(),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
  })
  .merge(addressSchema)
  .merge(clanSchema)
  .merge(guarantorSchema)
  .merge(attachmentFieldsSchema);

const newParentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email"),
  phone: z.string().min(1, "Phone number is required"),
  occupation: z.string().optional(),
});

const multiStudentSchema = z
  .object({
    students: z.array(studentItemSchema).min(1, "At least one student is required"),
    parentType: z.enum(["existing", "new"]),
    parentId: z.string().optional(),
    parent: z
      .object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        occupation: z.string().optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.parentType === "existing") {
      if (!data.parentId || String(data.parentId).trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["parentId"],
          message: "Please select an existing parent.",
        });
      }
    } else if (data.parentType === "new") {
      const result = newParentSchema.safeParse(data.parent);
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          ctx.addIssue({
            ...issue,
            path: ["parent", ...(Array.isArray(issue.path) ? issue.path : [])],
          });
        });
      }
    }
  });

type StudentItem = z.infer<typeof studentItemSchema>;

function optStr(v: string | undefined): string | null {
  if (v == null) return null;
  const t = v.trim();
  return t === "" ? null : t;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validation = multiStudentSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.error.format(),
        },
        { status: 400 }
      );
    }

    const validatedData = validation.data;
    const parentType = validatedData.parentType;
    const parentIdRaw = validatedData.parentId;
    const parentPayload = validatedData.parent;

    if (parentType !== "existing" && parentType !== "new") {
      return NextResponse.json(
        { error: "Invalid parent type. Use 'existing' or 'new'." },
        { status: 400 }
      );
    }

    let parentId: string | null = null;

    if (parentType === "existing") {
      const id = parentIdRaw?.trim();
      if (!id) {
        return NextResponse.json(
          { error: "Existing parent selection is required when using an existing parent." },
          { status: 400 }
        );
      }
      parentId = id;
    } else {
      if (
        !parentPayload ||
        !String(parentPayload.firstName ?? "").trim() ||
        !String(parentPayload.lastName ?? "").trim() ||
        !String(parentPayload.email ?? "").trim() ||
        !String(parentPayload.phone ?? "").trim()
      ) {
        return NextResponse.json(
          {
            error:
              "New parent details (first name, last name, email, phone) are required when adding a new parent.",
          },
          { status: 400 }
        );
      }
      const newParent = await prisma.parent.create({
        data: {
          firstName: parentPayload.firstName!.trim(),
          lastName: parentPayload.lastName!.trim(),
          email: parentPayload.email!.trim(),
          phone: parentPayload.phone!.trim(),
          occupation: (parentPayload.occupation ?? "").trim() || "",
        },
      });
      parentId = newParent.id;
    }

    const studentCount = await prisma.student.count();
    
    // Create all students in a transaction
    const createdStudents = await prisma.$transaction(async (prismaClient) => {
      const students: Student[] = [];
      
      for (let i = 0; i < validatedData.students.length; i++) {
        const studentData = validatedData.students[i];
        const admissionYear = new Date(studentData.admissionDate).getFullYear().toString().slice(2);
        const studentNumber = String(studentCount + i + 1).padStart(4, "0");
        const studentId = `STD-${admissionYear}-${studentNumber}`;
        
        const s = studentData as StudentItem;
        const student = await prismaClient.student.create({
          data: {
            firstName: s.firstName,
            lastName: s.lastName,
            dateOfBirth: new Date(s.dateOfBirth),
            gender: s.gender,
            address: s.address,
            admissionDate: new Date(s.admissionDate),
            phone: optStr(s.phone),
            email: optStr(s.email ?? "") ?? null,
            parentId: parentId,
            studentId,
            addressRegion: optStr(s.addressRegion),
            addressDistrict: optStr(s.addressDistrict),
            addressNeighborhood: optStr(s.addressNeighborhood),
            clanName: optStr(s.clanName),
            clanSub: optStr(s.clanSub),
            clanLineage: optStr(s.clanLineage),
            hasGuarantor: s.hasGuarantor ?? false,
            guarantorName: optStr(s.guarantorName),
            guarantorPhone: optStr(s.guarantorPhone),
            guarantorRelationship: optStr(s.guarantorRelationship),
            guarantorAddress: optStr(s.guarantorAddress),
            guarantorIdNumber: optStr(s.guarantorIdNumber),
            medicalCertificateUrl: optStr(s.medicalCertificateUrl),
            identityDocUrl: optStr(s.identityDocUrl),
            identityDocType: s.identityDocType ?? null,
            otherAttachments: Array.isArray(s.otherAttachments) ? s.otherAttachments : null,
          },
        });
        
        students.push(student);
      }
      
      return students;
    });
    
    return NextResponse.json(createdStudents, { status: 201 });
  } catch (error) {
    console.error("Error registering multiple students:", error);
    return NextResponse.json(
      { error: "Failed to register students" },
      { status: 500 }
    );
  }
}