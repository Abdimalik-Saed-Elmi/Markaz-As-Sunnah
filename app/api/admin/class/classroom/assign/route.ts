import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createStudentsClassroomSchema,
} from "@/app/validationSchema/studentClassroomMulti";
import { checkEnrollmentProgression } from "@/lib/enrollmentProgression";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createStudentsClassroomSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Filter out students who are already assigned
    const existingAssignments = await prisma.studentClassroom.findMany({
      where: {
        classroomId: body.classroomId,
        studentId: { in: body.studentId },
      },
      select: { studentId: true },
    });
    const existingStudentIds = new Set(existingAssignments.map((a) => a.studentId));
    const studentsToAssign = body.studentId.filter(
      (studentId: string) => !existingStudentIds.has(studentId)
    );

    // Enforce unit progression for each student
    for (const studentId of studentsToAssign) {
      const progressionError = await checkEnrollmentProgression(
        studentId,
        body.classroomId
      );
      if (progressionError) {
        return NextResponse.json(
          { error: progressionError.error },
          { status: progressionError.status }
        );
      }
    }

    // Create assignments only for students not already in the classroom
    const studentClassrooms = await prisma.$transaction(
      studentsToAssign.map((studentId: string) => 
        prisma.studentClassroom.create({
          data: {
            studentId,
            classroomId: body.classroomId,
            enrolledAt: body.enrolledAt || new Date().toISOString(),
          },
        })
      )
    );

    return NextResponse.json({
      assigned: studentClassrooms,
      alreadyAssigned: Array.from(existingStudentIds)
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating student classroom:", error);
    return NextResponse.json(
      { error: "Failed to create student classroom" },
      { status: 500 }
    );
  }
}
