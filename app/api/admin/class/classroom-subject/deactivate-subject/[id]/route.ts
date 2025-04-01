import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { updateClassroomSubjectSchema } from "@/app/validationSchema/classroomSubjectSchema";

// PATCH: Update an existing classroom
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
    const deactivateClassroomSubject = await prisma.classroomSubject.update({
      where: { id },
      data: {
        status: body.status,
      },
    });

    return NextResponse.json(deactivateClassroomSubject, { status: 200 });
  } catch (error) {
    console.error("Error updating classroom:", error);
    return NextResponse.json(
      { error: "Failed to update classroom" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a classroom
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = updateClassroomSubjectSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if classroom exists
    const existingClassroom = await prisma.classroom.findUnique({
      where: { id },
    });

    if (!existingClassroom) {
      return NextResponse.json({ error: "Classroom not found" }, { status: 404 });
    }

    // Delete the classroom
    await prisma.classroom.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Classroom deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting classroom:", error);
    return NextResponse.json(
      { error: "Failed to delete classroom" },
      { status: 500 }
    );
  }
}
