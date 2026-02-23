import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { z } from "zod";

const markCompleteSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  unitId: z.string().min(1, "Unit ID is required"),
});

// POST: Mark a student's unit progress as COMPLETED (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = markCompleteSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const { studentId, unitId } = validation.data;

    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const unit = await prisma.institutionUnit.findUnique({ where: { id: unitId } });
    if (!unit) {
      return NextResponse.json({ error: "Institution unit not found" }, { status: 404 });
    }

    const progress = await prisma.studentUnitProgress.upsert({
      where: {
        studentId_unitId: { studentId, unitId },
      },
      update: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
      create: {
        studentId,
        unitId,
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      data: progress,
      message: `Unit ${unit.name} marked as completed for student.`,
    });
  } catch (error) {
    console.error("Error updating unit progress:", error);
    return NextResponse.json(
      { error: "Failed to update unit progress" },
      { status: 500 }
    );
  }
}

// GET: List unit progress for a student (optional query studentId)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId query is required" },
        { status: 400 }
      );
    }

    const progress = await prisma.studentUnitProgress.findMany({
      where: { studentId },
      include: {
        unit: true,
        student: {
          select: { id: true, firstName: true, lastName: true, studentId: true },
        },
      },
      orderBy: { unit: { order: "asc" } },
    });

    return NextResponse.json({ success: true, data: progress });
  } catch (error) {
    console.error("Error fetching unit progress:", error);
    return NextResponse.json(
      { error: "Failed to fetch unit progress" },
      { status: 500 }
    );
  }
}
