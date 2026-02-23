import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateGradeSchema,
  gradeIdSchema,
} from "@/app/validationSchema/gradeSchema";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// PATCH: Update an existing grade
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const { id } = await params;

    const validation = updateGradeSchema.safeParse({ ...body, id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }
    const { gradeName, unitId } = validation.data;

    const existingGrade = await prisma.grade.findUnique({
      where: { id },
    });
    if (!existingGrade) {
      return NextResponse.json({ error: "Grade not found" }, { status: 404 });
    }

    const updatedGrade = await prisma.grade.update({
      where: { id },
      data: {
        gradeName,
        ...(unitId !== undefined && { unitId: unitId || null }),
      },
    });

    if (!hasPayload(updatedGrade)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(updatedGrade, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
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
    return handlePrismaError(error);
  }
}
