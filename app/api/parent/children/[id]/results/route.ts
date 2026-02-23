import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import prisma from "@/prisma/client";

async function getStudentIdForParent(childId: string, userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { parentId: true },
  });
  if (!user?.parentId) return null;
  const student = await prisma.student.findFirst({
    where: { id: childId, parentId: user.parentId },
    select: { id: true },
  });
  return student?.id ?? null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((session.user as { role?: string }).role !== "parent") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id: childId } = await params;
    const studentId = await getStudentIdForParent(childId, session.user.id);
    if (!studentId) {
      return NextResponse.json({ error: "Student not found or access denied" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const periodId = searchParams.get("periodId");

    const whereClause: {
      studentId: string;
      examSubject?: { examClassroom: { exam: { academicPeriodId: string } } };
    } = { studentId };
    if (periodId) {
      whereClause.examSubject = {
        examClassroom: {
          exam: { academicPeriodId: periodId },
        },
      };
    }

    const results = await prisma.examResult.findMany({
      where: whereClause,
      include: {
        examSubject: {
          include: {
            classroomSubject: {
              include: { subject: true },
            },
            examClassroom: {
              include: {
                exam: {
                  include: {
                    examType: true,
                    AcademicPeriod: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json(results);
  } catch (err) {
    console.error("Parent child results error:", err);
    return NextResponse.json({ error: "Failed to load results" }, { status: 500 });
  }
}
