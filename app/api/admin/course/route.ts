import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createCourseSchema,
  courseIdSchema,
} from "@/app/validationSchema/courseSchema";

// POST: Create a new course
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createCourseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const course = await prisma.course.create({
      data: {
        subjectId: body.subjectId,
        classroomId: body.classroomId,
        teacherId: body.teacherId,
        schedule: body.schedule || null,
      },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);
    return NextResponse.json(
      { error: "Failed to create course" },
      { status: 500 }
    );
  }
}

// GET: Fetch all courses
export async function GET(request: NextRequest) {
  try {
    const courses = await prisma.course.findMany();

    return NextResponse.json(courses, { status: 200 });
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}
