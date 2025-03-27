import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateStudentSchema,
  studentIdSchema,
} from "@/app/validationSchema/studentSchema";

// Function to generate a unique Student ID
async function generateStudentId(admissionYear: string) {
  // Count existing students to get the next available number
  const count = await prisma.student.count();

  // Format student number as a 4-digit string (e.g., 0001, 0023)
  const studentNumber = String(count + 1).padStart(4, "0");

  return `STD-${admissionYear}-${studentNumber}`;
}

// PATCH: Update an existing student
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateStudentSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }
    const studentId = await generateStudentId(body.admissionDate.slice(2, 4));


    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Update the student
    const updatedStudent = await prisma.student.update({
      where: { id },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        dateOfBirth: body.dateOfBirth,
        gender: body.gender,
        address: body.address,
        admissionDate: body.admissionDate,
        phone: body.phone || null,
        email: body.email || null,
        parentId: body.parentId || null,
        studentId,
      },
    });

    return NextResponse.json(updatedStudent, { status: 200 });
  } catch (error) {
    console.error("Error updating student:", error);
    return NextResponse.json(
      { error: "Failed to update student" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a student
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

    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Delete the student
    await prisma.student.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Student deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting student:", error);
    return NextResponse.json(
      { error: "Failed to delete student" },
      { status: 500 }
    );
  }
}
