import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateClassroomSubjectSchema,
  classroomSubjectIdSchema,
} from "@/app/validationSchema/classroomSubjectSchema";

// PATCH: Update an existing classroom subject
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;
    // Validate the body with the update schema
    const validation = updateClassroomSubjectSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if classroom subject exists
    const existingClassroomSubject = await prisma.classroomSubject.findUnique({
      where: { id },
    });

    if (!existingClassroomSubject) {
      return NextResponse.json(
        { error: "Classroom subject not found" },
        { status: 404 }
      );
    }

    // Update the classroom subject
    const updatedClassroomSubject = await prisma.classroomSubject.update({
      where: { id },
      data: {
        classroomId: body.classroomId,
        subjectId: body.assignments[0].subjectId,
        teacherId: body.assignments[0].teacherId,
        schedule: body.assignments[0].schedule,
      },
    });


    return NextResponse.json(updatedClassroomSubject, { status: 200 });
  } catch (error) {
    console.error("Error updating classroom subject:", error);
    return NextResponse.json(
      { error: "Failed to update classroom subject" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a classroom subject
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = classroomSubjectIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if classroom subject exists
    const existingClassroomSubject = await prisma.classroomSubject.findUnique({
      where: { id },
    });

    if (!existingClassroomSubject) {
      return NextResponse.json(
        { error: "Classroom subject not found" },
        { status: 404 }
      );
    }

    // Delete the classroom subject
    await prisma.classroomSubject.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Classroom subject deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting classroom subject:", error);
    return NextResponse.json(
      { error: "Failed to delete classroom subject" },
      { status: 500 }
    );
  }
}
