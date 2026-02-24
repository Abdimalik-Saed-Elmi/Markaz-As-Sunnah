import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateTeacher,
  teacherIdSchema,
} from "@/app/validationSchema/teacherSchema";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// PATCH: Update an existing teacher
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
    const validation = updateTeacher.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if teacher exists
    const existingTeacher = await prisma.teacher.findUnique({
      where: { id },
    });

    if (!existingTeacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const data = validation.data;
    const updatedTeacher = await prisma.teacher.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        address: data.address,
        hireDate: data.hireDate,
        phone: data.phone ?? undefined,
        email: data.email ?? undefined,
        employmentType: data.employmentType,
        addressRegion: data.addressRegion ?? null,
        addressDistrict: data.addressDistrict ?? null,
        addressNeighborhood: data.addressNeighborhood ?? null,
        clanName: data.clanName ?? null,
        clanSub: data.clanSub ?? null,
        clanLineage: data.clanLineage ?? null,
        hasGuarantor: data.hasGuarantor ?? false,
        guarantorName: data.guarantorName ?? null,
        guarantorPhone: data.guarantorPhone ?? null,
        guarantorRelationship: data.guarantorRelationship ?? null,
        guarantorAddress: data.guarantorAddress ?? null,
        guarantorIdNumber: data.guarantorIdNumber ?? null,
        medicalCertificateUrl: data.medicalCertificateUrl ?? null,
        identityDocUrl: data.identityDocUrl ?? null,
        identityDocType: data.identityDocType ?? null,
        otherAttachments: Array.isArray(data.otherAttachments) ? data.otherAttachments : null,
      },
    });

    if (!hasPayload(updatedTeacher)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(updatedTeacher, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// DELETE: Delete a teacher
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = teacherIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if teacher exists and include associated records
    const existingTeacher = await prisma.teacher.findUnique({
      where: { id },
      include: {
        classroomSubject: true,
        examResult: true,
        users: true,
      },
    });

    if (!existingTeacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Check associations and compile them
    const associations = {
      subjects: existingTeacher.classroomSubject.length,
      examResults: existingTeacher.examResult.length,
    };

    const hasAssociations = Object.values(associations).some(
      (count) => count > 0
    );

    if (hasAssociations) {
      return NextResponse.json(
        {
          error: "Cannot delete teacher that has associated records",
          associations,
          details: {
            subjects:
              existingTeacher.classroomSubject.length > 0
                ? `Teaching ${existingTeacher.classroomSubject.length} classroom subject(s)`
                : null,
            examResults:
              existingTeacher.examResult.length > 0
                ? `Has ${existingTeacher.examResult.length} exam result record(s)`
                : null,
          },
        },
        { status: 409 } // 409 Conflict
      );
    }

    // Delete associated user account if it exists
    if (existingTeacher.users[0]) {
      await prisma.user.delete({
        where: { id: existingTeacher.users[0].id },
      });
    }

    // Delete the teacher if no associations exist
    await prisma.teacher.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Teacher deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return handlePrismaError(error);
  }
}
