import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createStudentClassroomSchema,
} from "@/app/validationSchema/studentClassroomSchema";
import { checkEnrollmentProgression } from "@/lib/enrollmentProgression";

// POST: Create a new student classroom
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createStudentClassroomSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const progressionError = await checkEnrollmentProgression(
      body.studentId,
      body.classroomId
    );
    if (progressionError) {
      return NextResponse.json(
        { error: progressionError.error },
        { status: progressionError.status }
      );
    }

  // Check if student is already assigned to this classroom
  const existingAssignment = await prisma.studentClassroom.findFirst({
    where: {
      studentId: body.studentId,
      classroomId: body.classroomId,
    },
  });

  if (existingAssignment) {
    return NextResponse.json(
      { error: "Student is already assigned to this classroom" },
      { status: 409 }
    );
  }
   
    const studentClassroom = await prisma.studentClassroom.create({
      data: {
        studentId: body.studentId,
        classroomId: body.classroomId,
        enrolledAt: body.enrolledAt || new Date().toISOString(),
      },
    });

    return NextResponse.json(studentClassroom, { status: 201 });
  } catch (error) {
    console.error("Error creating student classroom:", error);
    return NextResponse.json(
      { error: "Failed to create student classroom" },
      { status: 500 }
    );
  }
}

// GET: Fetch all student classrooms
export async function GET(request: NextRequest) {
  try {
    const studentClassrooms = await prisma.studentClassroom.findMany({
      include:{
        student: true,
        classroom: true,
      }
    });

    return NextResponse.json(studentClassrooms, { status: 200 });
  } catch (error) {
    console.error("Error fetching student classrooms:", error);
    return NextResponse.json(
      { error: "Failed to fetch student classrooms" },
      { status: 500 }
    );
  }
}
