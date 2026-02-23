import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateClassroomSchema,
  classroomIdSchema,
} from "@/app/validationSchema/classroomSchema";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

// GET: Fetch a single classroom by id
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const classroom = await prisma.classroom.findUnique({
      where: { id },
      include: {
        grade: true,
      },
    });
    if (!classroom) {
      return NextResponse.json({ error: "Classroom not found" }, { status: 404 });
    }
    return NextResponse.json({
      id: classroom.id,
      className: classroom.className,
      grade: {
        id: classroom.grade.id,
        gradeName: classroom.grade.gradeName,
      },
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch classroom" },
      { status: 500 }
    );
  }
}

// PATCH: Update an existing classroom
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

    const data = validation.data;
    const updatedClassroom = await prisma.classroom.update({
      where: { id },
      data: {
        className: data.className,
        gradeId: data.gradeId,
        academicPeriodId: data.academicPeriodId ?? existingClassroom.academicPeriodId,
      },
    });

    if (!hasPayload(updatedClassroom)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(updatedClassroom, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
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

    // Check if classroom exists and include related entities
    const existingClassroom = await prisma.classroom.findUnique({
      where: { id },
      include: {
        StudentClassroom: true,
        classroomSubjects: true,
        examClassroom: true,
        Attendance: true,
      },
    });

    if (!existingClassroom) {
      return NextResponse.json({ error: "Classroom not found" }, { status: 404 });
    }

    // Check associations and compile them into a structured response
    const associations = {
      students: existingClassroom.StudentClassroom.length,
      subjects: existingClassroom.classroomSubjects.length,
      exams: existingClassroom.examClassroom.length,
      attendance: existingClassroom.Attendance.length,
    };

    const hasAssociations = Object.values(associations).some((count) => count > 0);

    if (hasAssociations) {
      return NextResponse.json(
        {
          error: "Cannot delete classroom that has associated records",
          associations,
          details: {
            students:
              existingClassroom.StudentClassroom.length > 0
                ? `${existingClassroom.StudentClassroom.length} student(s) enrolled`
                : null,
            subjects:
              existingClassroom.classroomSubjects.length > 0
                ? `${existingClassroom.classroomSubjects.length} subject(s) assigned`
                : null,
            exams:
              existingClassroom.examClassroom.length > 0
                ? `${existingClassroom.examClassroom.length} exam(s) linked`
                : null,
            attendance:
              existingClassroom.Attendance.length > 0
                ? `${existingClassroom.Attendance.length} attendance record(s)`
                : null,
          },
        },
        { status: 409 } // 409 Conflict
      );
    }

    // Delete the classroom if no associations exist
    await prisma.classroom.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Classroom deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return handlePrismaError(error);
  }
}
