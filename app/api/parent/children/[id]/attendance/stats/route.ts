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

    const attendanceRecords = await prisma.attendance.findMany({
      where: whereClause,
      orderBy: { date: "asc" },
    });

    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter((r) => r.status === "PRESENT").length;
    const absentDays = attendanceRecords.filter((r) => r.status === "ABSENT").length;
    const lateDays = attendanceRecords.filter((r) => r.status === "LATE").length;
    const excusedDays = attendanceRecords.filter((r) => r.status === "EXCUSED").length;
    const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let currentStreak = 0;
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const record = attendanceRecords.find((r) => {
        const d = new Date(r.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === checkDate.getTime();
      });
      if (record?.status === "PRESENT") currentStreak++;
      else break;
    }

    let longestStreak = 0;
    let tempStreak = 0;
    for (const record of attendanceRecords) {
      if (record.status === "PRESENT") {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else tempStreak = 0;
    }

    return NextResponse.json({
      totalDays,
      presentDays,
      absentDays,
      lateDays,
      excusedDays,
      attendanceRate,
      currentStreak,
      longestStreak,
    });
  } catch (err) {
    console.error("Parent child attendance stats error:", err);
    return NextResponse.json({ error: "Failed to load attendance stats" }, { status: 500 });
  }
}
