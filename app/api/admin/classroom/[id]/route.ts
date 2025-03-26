import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateClassroomSchema,
  classroomIdSchema,
} from "@/app/validationSchema/classroomSchema";

// PATCH: Update an existing classroom
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateClassroomSchema.safeParse({ ...body, id });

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

    // Update the classroom
    const updatedClassroom = await prisma.classroom.update({
      where: { id },
      data: {
        className: body.className,
        gradeId: body.gradeId,
        academicYear: body.academicYear,
      },
    });

    return NextResponse.json(updatedClassroom, { status: 200 });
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
    const validation = classroomIdSchema.safeParse({ id });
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
