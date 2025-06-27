import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createGradeSchema } from "@/app/validationSchema/gradeSchema";

// POST: Create a new grade
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createGradeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const grade = await prisma.grade.create({
      data: {
        gradeName: body.gradeName,
      },
    });

    return NextResponse.json(grade, { status: 201 });
  } catch (error) {
    console.error("Error creating grade:", error);
    return NextResponse.json(
      { error: "Failed to create grade" },
      { status: 500 }
    );
  }
}

// GET: Fetch all grades
export async function GET(request: NextRequest) {
  try {
    const grades = await prisma.grade.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        classrooms: true, // Include classrooms associated with the grade
      },
    });

    return NextResponse.json(grades, { status: 200 });
  } catch (error) {
    console.error("Error fetching grades:", error);
    return NextResponse.json(
      { error: "Failed to fetch grades" },
      { status: 500 }
    );
  }
}
