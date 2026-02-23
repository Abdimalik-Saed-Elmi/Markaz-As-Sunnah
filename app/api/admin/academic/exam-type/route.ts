import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createExamTypeSchema } from "@/app/validationSchema/exam/examType";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// POST: Create a new exam type
export async function POST(request: NextRequest) {
  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const validation = createExamTypeSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const { typeName, description, weight } = validation.data;
    const examType = await prisma.examType.create({
      data: {
        name: typeName,
        description,
        weight,
      },
    });

    if (!hasPayload(examType)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(examType, { status: 201 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// GET: Fetch all exam types
export async function GET(request: NextRequest) {
  try {
    const examTypes = await prisma.examType.findMany();
    if (!hasPayload(examTypes)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(examTypes, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}
