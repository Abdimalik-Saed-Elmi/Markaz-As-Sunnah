import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateExamTypeSchema,
  examTypeIdSchema,
} from "@/app/validationSchema/exam/examType";

// PATCH: Update an existing exam type
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateExamTypeSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if exam type exists
    const existingExamType = await prisma.examType.findUnique({
      where: { id },
    });

    if (!existingExamType) {
      return NextResponse.json({ error: "Exam type not found" }, { status: 404 });
    }

    // Update the exam type
    const updatedExamType = await prisma.examType.update({
      where: { id },
      data: {
        name: body.typeName,
        description: body.description,
        weight: body.weight,
      },
    });

    return NextResponse.json(updatedExamType, { status: 200 });
  } catch (error) {
    console.error("Error updating exam type:", error);
    return NextResponse.json(
      { error: "Failed to update exam type" },
      { status: 500 }
    );
  }
}

// DELETE: Delete an exam type
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = examTypeIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if exam type exists
    const existingExamType = await prisma.examType.findUnique({
      where: { id },
    });

    if (!existingExamType) {
      return NextResponse.json({ error: "Exam type not found" }, { status: 404 });
    }

    // Delete the exam type
    await prisma.examType.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Exam type deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting exam type:", error);
    return NextResponse.json(
      { error: "Failed to delete exam type" },
      { status: 500 }
    );
  }
}
