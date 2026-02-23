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
    const month = searchParams.get("month");

    const whereClause: { studentId: string; date?: { gte: Date; lte: Date } } = {
      studentId,
    };
    if (month) {
      const [year, monthNum] = month.split("-");
      whereClause.date = {
        gte: new Date(parseInt(year, 10), parseInt(monthNum, 10) - 1, 1),
        lte: new Date(parseInt(year, 10), parseInt(monthNum, 10), 0),
      };
    }

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        classroom: {
          include: { grade: true },
        },
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(attendance);
  } catch (err) {
    console.error("Parent child attendance error:", err);
    return NextResponse.json({ error: "Failed to load attendance" }, { status: 500 });
  }
}
