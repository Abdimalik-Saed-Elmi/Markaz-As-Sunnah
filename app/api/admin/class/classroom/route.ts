import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createClassroomSchema,
  classroomIdSchema,
} from "@/app/validationSchema/classroomSchema";

// POST: Create a new classroom
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createClassroomSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const classroom = await prisma.classroom.create({
      data: {
        className: body.className,
        gradeId: body.gradeId,
        academicYear: body.academicYear,
      },
    });

    return NextResponse.json(classroom, { status: 201 });
  } catch (error) {
    console.error("Error creating classroom:", error);
    return NextResponse.json(
      { error: "Failed to create classroom" },
      { status: 500 }
    );
  }
}

// GET: Fetch all classrooms
export async function GET(request: NextRequest) {
  try {
    const classrooms = await prisma.classroom.findMany({
      include:{
        grade: true,
      }
    });

    return NextResponse.json(classrooms, { status: 200 });
  } catch (error) {
    console.error("Error fetching classrooms:", error);
    return NextResponse.json(
      { error: "Failed to fetch classrooms" },
      { status: 500 }
    );
  }
}
