import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateSubjectSchema,
  subjectIdSchema,
} from "@/app/validationSchema/subjectSchema";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// PATCH: Update an existing subject
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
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

    const { subjectName, subjectCode, curriculum } = validation.data;
    const updatedSubject = await prisma.subject.update({
      where: { id },
      data: { subjectName, subjectCode, curriculum },
    });

    if (!hasPayload(updatedSubject)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(updatedSubject, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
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

    // Check if subject exists and include associated classroom subjects
    const existingSubject = await prisma.subject.findUnique({
      where: { id },
      include: {
        classroomSubjects: {
          include: {
            classroom: true,
          },
        },
      },
    });

    if (!existingSubject) {
      return NextResponse.json(
        { error: "Subject not found" },
        { status: 404 }
      );
    }

    // Check if there are associated classroom subjects
    if (existingSubject.classroomSubjects.length > 0) {
      // Create a more detailed response that shows classrooms where this subject is taught
      const classroomDetails = existingSubject.classroomSubjects.map((cs) => {
        return {
          classroomId: cs.classroomId,
          className: cs.classroom.className,
          gradeId: cs.classroom.gradeId,
        };
      });

      return NextResponse.json(
        {
          error: "Cannot delete subject that is being taught in classrooms",
          classrooms: classroomDetails,
          count: existingSubject.classroomSubjects.length,
        },
        { status: 409 } // 409 Conflict
      );
    }

    // Delete the subject if no associations exist
    await prisma.subject.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Subject deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return handlePrismaError(error);
  }
}
