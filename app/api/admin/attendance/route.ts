import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET /api/admin/attendance
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const classId = searchParams.get("classId");
    const date = searchParams.get("date");

    if (!classId || !date) {
      return NextResponse.json(
        { error: "Class ID and date are required" },
        { status: 400 }
      );
    }

    const attendance = await prisma.attendance.findMany({
      where: {
        classId,
        date: new Date(date),
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
          },
        },
      },
    });

    return NextResponse.json(attendance);
  } catch (error) {
    console.error("Error fetching attendance:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/admin/attendance
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { classId, date, attendance } = body;

    if (!classId || !date || !attendance) {
      return NextResponse.json(
        { error: "Class ID, date, and attendance data are required" },
        { status: 400 }
      );
    }

    // Create attendance records
    const attendanceRecords = await Promise.all(
      attendance.map(async (record: { studentId: string; status: string }) => {
        return prisma.attendance.upsert({
          where: {
            studentId_date: {
              studentId: record.studentId,
              date: new Date(date),
            },
          },
          update: {
            status: record.status,
          },
          create: {
            studentId: record.studentId,
            classId,
            date: new Date(date),
            status: record.status,
          },
        });
      })
    );

    return NextResponse.json(attendanceRecords);
  } catch (error) {
    console.error("Error saving attendance:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 