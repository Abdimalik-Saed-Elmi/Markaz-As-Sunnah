import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateStudentClassroomSchema,
  studentClassroomIdSchema,
} from "@/app/validationSchema/studentClassroomSchema";

// PATCH: Update an existing student classroom
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateStudentClassroomSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if student classroom exists
    const existingStudentClassroom = await prisma.studentClassroom.findUnique({
      where: { id },
    });

    if (!existingStudentClassroom) {
      return NextResponse.json(
        { error: "Student classroom not found" },
        { status: 404 }
      );
    }

    // Update the student classroom
    const updatedStudentClassroom = await prisma.studentClassroom.update({
      where: { id },
      data: {
        studentId: body.studentId,
        classroomId: body.classroomId,
        enrolledAt: body.enrolledAt,
      },
    });

    return NextResponse.json(updatedStudentClassroom, { status: 200 });
  } catch (error) {
    console.error("Error updating student classroom:", error);
    return NextResponse.json(
      { error: "Failed to update student classroom" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a student classroom
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = studentClassroomIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if student classroom exists
    const existingStudentClassroom = await prisma.studentClassroom.findUnique({
      where: { id },
    });

    if (!existingStudentClassroom) {
      return NextResponse.json(
        { error: "Student classroom not found" },
        { status: 404 }
      );
    }

    // Delete the student classroom
    await prisma.studentClassroom.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Student classroom deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting student classroom:", error);
    return NextResponse.json(
      { error: "Failed to delete student classroom" },
      { status: 500 }
    );
  }
}

// GET: Fetch a specific student classroom by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Delete the student classroom
   const students = await prisma.studentClassroom.findMany({
      where: { classroomId: id },
      include: {
        student:{
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
          },
        }
      }
    });

      return NextResponse.json(students, { status: 200 });
  } catch (error) {
    console.error("Error getting student classroom:", error);
    return NextResponse.json(
      { error: "Failed to get student classroom" },
      { status: 500 }
    );
  }
}
