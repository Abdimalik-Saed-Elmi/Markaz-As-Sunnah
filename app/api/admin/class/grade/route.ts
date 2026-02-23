import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createGradeSchema } from "@/app/validationSchema/gradeSchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// POST: Create a new grade
export async function POST(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const validation = createGradeSchema.safeParse(body);
    if (!validation.success) return NextResponse.json(validation.error.format(), { status: 400 });
    const { gradeName, unitId } = validation.data;

    const grade = await prisma.grade.create({
      data: {
        gradeName,
        unitId: unitId || undefined,
      },
    });
    if (!hasPayload(grade)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(grade, { status: 201 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// GET: Fetch all grades
export async function GET() {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const grades = await prisma.grade.findMany({
      orderBy: { createdAt: "desc" },
      include: { classrooms: true, unit: true },
    });
    if (!hasPayload(grades)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(grades, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}
