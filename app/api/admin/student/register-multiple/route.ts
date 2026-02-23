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

const multiStudentSchema = z.object({
  students: z.array(studentItemSchema).min(1, "At least one student is required"),
  parentType: z.enum(["existing", "new"]),
  parentId: z.string().optional(),
  parent: z
    .object({
      firstName: z.string().min(1, "First name is required"),
      lastName: z.string().min(1, "Last name is required"),
      email: z.string().email("Invalid email"),
      phone: z.string().min(1, "Phone number is required"),
      occupation: z.string().optional(),
    })
    .optional(),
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
      return NextResponse.json({
        error: "Validation failed",
        details: validation.error.format()
      }, { status: 400 });
    }
    
    const validatedData = validation.data;
    
    // Get the current student count
    const studentCount = await prisma.student.count();
    
    // Handle parent information
    let parentId = validatedData.parentType === 'existing' ? validatedData.parentId : null;
    
    // Create new parent if needed
    if (validatedData.parentType === 'new' && validatedData.parent) {
      const newParent = await prisma.parent.create({
        data: {
          firstName: validatedData.parent.firstName,
          lastName: validatedData.parent.lastName,
          email: validatedData.parent.email,
          phone: validatedData.parent.phone,
          occupation: validatedData.parent.occupation || "",
        }
      });
      parentId = newParent.id;
    }
    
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