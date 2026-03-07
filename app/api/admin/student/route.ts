import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createStudentSchema } from "@/app/validationSchema/studentSchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { getEffectiveBranchId } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

function toDate(value: any) {
  // Ensures Prisma DateTime fields get a real Date object
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

// POST: Create a new student (supports single or bulk); scoped to active branch when set
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const branchId = getEffectiveBranchId(request, session as SessionWithBranch) ?? undefined;

    const body = await request.json();
    const studentsData = Array.isArray(body) ? body : [body];

    // Validate all students first
    for (const [index, studentData] of studentsData.entries()) {
      const validation = createStudentSchema.safeParse(studentData);

      if (!validation.success) {
        return NextResponse.json(
          {
            error: "Validation failed",
            details: validation.error.format(),
            failedStudentIndex: index,
          },
          { status: 400 }
        );
      }
    }

    // Get current student count once (note: still not perfect for concurrency, but OK with duplicate guard)
    const studentCount = await prisma.student.count();

    const createdStudents = await prisma.$transaction(async (tx) => {
      const students: any[] = [];

      for (let i = 0; i < studentsData.length; i++) {
        const studentData = studentsData[i];

        const admissionDate = toDate(studentData.admissionDate);
        const dob = toDate(studentData.dateOfBirth);

        if (!admissionDate || !dob) {
          return NextResponse.json(
            { error: "Invalid date format (admissionDate/dateOfBirth)" },
            { status: 400 }
          ) as any;
        }

        // ✅ 1) DUPLICATE GUARD (idempotency)
        // If the same student data is submitted multiple times, reuse existing instead of inserting again.
        const existingStudent = await tx.student.findFirst({
          where: {
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            admissionDate: admissionDate,
            phone: studentData.phone ?? null,
            email: studentData.email ?? null,
          },
        });

        if (existingStudent) {
          students.push(existingStudent);
          continue;
        }

        // admissionDate expected ISO string e.g. "2026-02-21"
        const admissionYear = String(studentData.admissionDate).slice(2, 4);
        const studentNumber = String(studentCount + i + 1).padStart(4, "0");
        const studentId = `STD-${admissionYear}-${studentNumber}`;

        // ✅ 2) Handle parent (reuse if exists)
        let parentId = studentData.parentId ?? null;

        if (!parentId && studentData.parent) {
          // Try find existing parent by phone first (best), else by email if provided
          const existingParent = await tx.parent.findFirst({
            where: {
              OR: [
                studentData.parent.phone
                  ? { phone: studentData.parent.phone }
                  : undefined,
                studentData.parent.email
                  ? { email: studentData.parent.email }
                  : undefined,
              ].filter(Boolean) as any,
            },
          });

          if (existingParent) {
            parentId = existingParent.id;
          } else {
            const newParent = await tx.parent.create({
              data: {
                firstName: studentData.parent.firstName,
                lastName: studentData.parent.lastName,
                email: studentData.parent.email ?? null,
                phone: studentData.parent.phone,
                occupation: studentData.parent.occupation ?? null,
              },
            });
            parentId = newParent.id;
          }
        }

        const student = await tx.student.create({
          data: {
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            dateOfBirth: dob,
            gender: studentData.gender,
            address: studentData.address,
            admissionDate: admissionDate,
            phone: studentData.phone ?? null,
            email: studentData.email ?? null,
            parentId: parentId ?? null,
            studentId,
            addressRegion: studentData.addressRegion ?? null,
            addressDistrict: studentData.addressDistrict ?? null,
            addressNeighborhood: studentData.addressNeighborhood ?? null,
            clanName: studentData.clanName ?? null,
            clanSub: studentData.clanSub ?? null,
            clanLineage: studentData.clanLineage ?? null,
            hasGuarantor: studentData.hasGuarantor ?? false,
            guarantorName: studentData.guarantorName ?? null,
            guarantorPhone: studentData.guarantorPhone ?? null,
            guarantorRelationship: studentData.guarantorRelationship ?? null,
            guarantorAddress: studentData.guarantorAddress ?? null,
            guarantorIdNumber: studentData.guarantorIdNumber ?? null,
            medicalCertificateUrl: studentData.medicalCertificateUrl ?? null,
            identityDocUrl: studentData.identityDocUrl ?? null,
            identityDocType: studentData.identityDocType ?? null,
            otherAttachments: Array.isArray(studentData.otherAttachments) ? studentData.otherAttachments : null,
            ...(branchId && { branchId }),
          },
        });

        students.push(student);
      }

      return students;
    });

    // If transaction returned a NextResponse (due to invalid date inside tx), just return it
    if (createdStudents instanceof NextResponse) return createdStudents;

    return NextResponse.json(createdStudents, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error creating students:", message);

    return NextResponse.json(
      { error: "Failed to create students", details: message },
      { status: 500 }
    );
  }
}

// GET: Fetch all students (scoped by branch). Use ?branchId= when on institution page so data refreshes per institution.
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const url = new URL(request.url);
    const queryBranchId = url.searchParams.get("branchId") ?? undefined;
    const branchId = queryBranchId || getEffectiveBranchId(request, session as SessionWithBranch);
    const where = branchId ? { branchId } : {};

    const students = await prisma.student.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        parent: true,
        users: {
          select: {
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    return NextResponse.json(students, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error fetching students:", message);

    return NextResponse.json(
      { error: "Failed to fetch students", details: message },
      { status: 500 }
    );
  }
}