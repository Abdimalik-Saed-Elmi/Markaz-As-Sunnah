import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateTeacher,
  teacherIdSchema,
} from "@/app/validationSchema/teacherSchema";

// PATCH: Update an existing teacher
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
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

    // Update the teacher
    const updatedTeacher = await prisma.teacher.update({
      where: { id },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        dateOfBirth: body.dateOfBirth,
        gender: body.gender,
        address: body.address,
        hireDate: body.hireDate,
        phone: body.phone || null,
        email: body.email || null,
        employmentType: body.employmentType,
      },
    });

    return NextResponse.json(updatedTeacher, { status: 200 });
  } catch (error) {
    console.error("Error updating teacher:", error);
    return NextResponse.json(
      { error: "Failed to update teacher" },
      { status: 500 }
    );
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
        user: true,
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
    if (existingTeacher.user) {
      await prisma.user.delete({
        where: { id: existingTeacher.user.id },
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
    console.error("Error deleting teacher:", error);
    return NextResponse.json(
      { error: "Failed to delete teacher" },
      { status: 500 }
    );
  }
}
