import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateSubjectSchema,
  subjectIdSchema,
} from "@/app/validationSchema/subjectSchema";

// PATCH: Update an existing subject
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateSubjectSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if subject exists
    const existingSubject = await prisma.subject.findUnique({
      where: { id },
    });

    if (!existingSubject) {
      return NextResponse.json(
        { error: "Subject not found" },
        { status: 404 }
      );
    }

    // Update the subject
    const updatedSubject = await prisma.subject.update({
      where: { id },
      data: {
        subjectName: body.subjectName,
        subjectCode: body.subjectCode,
        curriculum: body.curriculum,
      },
    });

    return NextResponse.json(updatedSubject, { status: 200 });
  } catch (error) {
    console.error("Error updating subject:", error);
    return NextResponse.json(
      { error: "Failed to update subject" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a subject
export async function DELETE(
   request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = subjectIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if subject exists
    const existingSubject = await prisma.subject.findUnique({
      where: { id },
    });

    if (!existingSubject) {
      return NextResponse.json(
        { error: "Subject not found" },
        { status: 404 }
      );
    }

    // Delete the subject
    await prisma.subject.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Subject deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting subject:", error);
    return NextResponse.json(
      { error: "Failed to delete subject" },
      { status: 500 }
    );
  }
}
