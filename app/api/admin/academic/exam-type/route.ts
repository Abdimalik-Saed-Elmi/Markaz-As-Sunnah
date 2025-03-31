import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createExamTypeSchema } from "@/app/validationSchema/exam/examType";

// POST: Create a new exam type
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createExamTypeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const examType = await prisma.examType.create({
      data: {
        name: body.typeName,
        description: body.description,
        weight: body.weight,
      },
    });

    return NextResponse.json(examType, { status: 201 });
  } catch (error) {
    console.error("Error creating exam type:", error);
    return NextResponse.json(
      { error: "Failed to create exam type" },
      { status: 500 }
    );
  }
}

// GET: Fetch all exam types
export async function GET(request: NextRequest) {
  try {
    const examTypes = await prisma.examType.findMany();

    return NextResponse.json(examTypes, { status: 200 });
  } catch (error) {
    console.error("Error fetching exam types:", error);
    return NextResponse.json(
      { error: "Failed to fetch exam types" },
      { status: 500 }
    );
  }
}
