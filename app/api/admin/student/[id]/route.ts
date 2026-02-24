import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { updateStudentSchema, studentIdSchema } from "@/app/validationSchema/studentSchema";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// ✅ Helper: safe date conversion
function toDate(value: any) {
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * PATCH: Update an existing student
 * Note:
 * - We DO NOT regenerate studentId on update.
 * - studentId should be stable once created, otherwise you’ll keep changing STD-xx-xxxx.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateStudentSchema.safeParse({ ...body, id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingStudent) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const dob = body.dateOfBirth ? toDate(body.dateOfBirth) : null;
    const admissionDate = body.admissionDate ? toDate(body.admissionDate) : null;

    if (body.dateOfBirth && !dob) {
      return NextResponse.json({ error: "Invalid dateOfBirth" }, { status: 400 });
    }
    if (body.admissionDate && !admissionDate) {
      return NextResponse.json({ error: "Invalid admissionDate" }, { status: 400 });
    }

    const d = validation.data;
    const updatedStudent = await prisma.student.update({
      where: { id },
      data: {
        firstName: d.firstName,
        lastName: d.lastName,
        dateOfBirth: dob ?? undefined,
        gender: d.gender,
        address: d.address,
        admissionDate: admissionDate ?? undefined,
        phone: d.phone ?? null,
        email: d.email ?? null,
        parentId: d.parentId ?? null,
        addressRegion: d.addressRegion ?? null,
        addressDistrict: d.addressDistrict ?? null,
        addressNeighborhood: d.addressNeighborhood ?? null,
        clanName: d.clanName ?? null,
        clanSub: d.clanSub ?? null,
        clanLineage: d.clanLineage ?? null,
        hasGuarantor: d.hasGuarantor ?? false,
        guarantorName: d.guarantorName ?? null,
        guarantorPhone: d.guarantorPhone ?? null,
        guarantorRelationship: d.guarantorRelationship ?? null,
        guarantorAddress: d.guarantorAddress ?? null,
        guarantorIdNumber: d.guarantorIdNumber ?? null,
        medicalCertificateUrl: d.medicalCertificateUrl ?? null,
        identityDocUrl: d.identityDocUrl ?? null,
        identityDocType: d.identityDocType ?? null,
        otherAttachments: Array.isArray(d.otherAttachments) ? d.otherAttachments : null,
      },
    });

    if (!hasPayload(updatedStudent)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(updatedStudent, { status: 200 });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
}

/**
 * DELETE: Delete a student safely
 * - If has associations -> return 409 with details
 * - Delete related user account(s) if exist (schema changed -> users[])
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = studentIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if student exists and include all related entities
    const existingStudent = await prisma.student.findUnique({
      where: { id },
      include: {
        studentClassroom: true,
        attendances: true,
        examResults: true,
        borrowedBooks: true,
        fees: true,
        studentFee: true,
        Invoice: true,
        // ✅ schema changed: Student has `users` not `user`
        users: true,
      },
    });

    if (!existingStudent) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Check associations and compile them
    const unreturnedBooksCount = existingStudent.borrowedBooks.filter(
      (book) => !book.returnedAt
    ).length;

    const associations = {
      classrooms: existingStudent.studentClassroom.length,
      attendance: existingStudent.attendances.length,
      examResults: existingStudent.examResults.length,
      borrowedBooks: unreturnedBooksCount,
      fees: existingStudent.fees.length,
      invoices: existingStudent.Invoice.length,
    };

    const hasAssociations = Object.values(associations).some((count) => count > 0);

    if (hasAssociations) {
      return NextResponse.json(
        {
          error: "Cannot delete student that has associated records",
          associations,
          details: {
            classrooms:
              existingStudent.studentClassroom.length > 0
                ? `Enrolled in ${existingStudent.studentClassroom.length} classroom(s)`
                : null,
            attendance:
              existingStudent.attendances.length > 0
                ? `Has ${existingStudent.attendances.length} attendance record(s)`
                : null,
            examResults:
              existingStudent.examResults.length > 0
                ? `Has ${existingStudent.examResults.length} exam result(s)`
                : null,
            borrowedBooks:
              unreturnedBooksCount > 0
                ? `Has ${unreturnedBooksCount} unreturned book(s)`
                : null,
            fees:
              existingStudent.fees.length > 0
                ? `Has ${existingStudent.fees.length} fee record(s)`
                : null,
            invoices:
              existingStudent.Invoice.length > 0
                ? `Has ${existingStudent.Invoice.length} invoice(s)`
                : null,
          },
        },
        { status: 409 } // Conflict
      );
    }

    // ✅ Delete user accounts (if exist) + student in a transaction
    await prisma.$transaction(async (tx) => {
      if (existingStudent.users?.length) {
        await tx.user.deleteMany({
          where: { id: { in: existingStudent.users.map((u) => u.id) } },
        });
      }

      await tx.student.delete({ where: { id } });
    });

    return NextResponse.json(
      { message: "Student deleted successfully" },
      { status: 200 }
    );
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
}