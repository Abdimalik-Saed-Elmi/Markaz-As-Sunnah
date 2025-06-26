import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateGradeSchema,
  gradeIdSchema,
} from "@/app/validationSchema/gradeSchema";

// PATCH: Update an existing grade
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateGradeSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if grade exists
    const existingGrade = await prisma.grade.findUnique({
      where: { id },
    });

    if (!existingGrade) {
      return NextResponse.json({ error: "Grade not found" }, { status: 404 });
    }

    // Update the grade
    const updatedGrade = await prisma.grade.update({
      where: { id },
      data: {
        gradeName: body.gradeName,
      },
    });

    return NextResponse.json(updatedGrade, { status: 200 });
  } catch (error) {
    console.error("Error updating grade:", error);
    return NextResponse.json(
      { error: "Failed to update grade" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a grade
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = gradeIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if grade exists and include associated classrooms
    const existingGrade = await prisma.grade.findUnique({
      where: { id },
      include: { classrooms: true },
    });

    if (!existingGrade) {
      return NextResponse.json({ error: "Grade not found" }, { status: 404 });
    }

    // Check if there are associated classrooms
    if (existingGrade.classrooms.length > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete grade that has classrooms assigned to it",
          classrooms: existingGrade.classrooms.map((classroom) => ({
            id: classroom.id,
            className: classroom.className,
          })),
          count: existingGrade.classrooms.length,
        },
        { status: 409 } // 409 Conflict
      );
    }

    // Delete the grade if no associations exist
    await prisma.grade.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Grade deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting grade:", error);
    return NextResponse.json(
      { error: "Failed to delete grade" },
      { status: 500 }
    );
  }
}
