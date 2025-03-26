import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createClassroomSubjectSchema,
} from "@/app/validationSchema/classroomSubjectSchema";

// POST: Create a new classroom subject
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createClassroomSubjectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const classroomSubject = await prisma.classroomSubject.create({
      data: {
        classroomId: body.classroomId,
        subjectId: body.subjectId,
        assignedDate: body.assignedDate || new Date().toISOString(),
      },
    });

    return NextResponse.json(classroomSubject, { status: 201 });
  } catch (error) {
    console.error("Error creating classroom subject:", error);
    return NextResponse.json(
      { error: "Failed to create classroom subject" },
      { status: 500 }
    );
  }
}

// GET: Fetch all classroom subjects
export async function GET(request: NextRequest) {
  try {
    const classroomSubjects = await prisma.classroomSubject.findMany();

    return NextResponse.json(classroomSubjects, { status: 200 });
  } catch (error) {
    console.error("Error fetching classroom subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch classroom subjects" },
      { status: 500 }
    );
  }
}
