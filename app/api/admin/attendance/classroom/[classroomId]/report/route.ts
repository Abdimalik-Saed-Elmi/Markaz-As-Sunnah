import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ classroomId: string }> }
) {
  try {
    // Validate session
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Please log in" },
        { status: 401 }
      );
    }

    const { classroomId } = await params;

    if (!classroomId) {
      return NextResponse.json(
        { error: "Classroom ID is required" },
        { status: 400 }
      );
    }

    // Get query parameters
    const url = new URL(request.url);
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");

    // Build date filter
    const dateFilter: any = {};
    if (startDate && endDate) {
      dateFilter.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Get classroom details
    const classroom = await prisma.classroom.findUnique({
      where: { id: classroomId },
      include: {
        grade: true,
      },
    });

    if (!classroom) {
      return NextResponse.json(
        { error: "Classroom not found" },
        { status: 404 }
      );
    }

    // Get all students in the classroom
    const students = await prisma.studentClassroom.findMany({
      where: { classroomId },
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

    // Get attendance records for all students in the classroom
    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        classroomId,
        ...dateFilter,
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
      orderBy: {
        date: "desc",
      },
    });

    // Calculate attendance statistics for each student
    const studentStats = students.map((studentClassroom) => {
      const studentAttendance = attendanceRecords.filter(
        (record) => record.student.id === studentClassroom.student.id
      );

      const totalDays = studentAttendance.length;
      const presentDays = studentAttendance.filter(
        (record) => record.status === "PRESENT"
      ).length;
      const absentDays = studentAttendance.filter(
        (record) => record.status === "ABSENT"
      ).length;
      const lateDays = studentAttendance.filter(
        (record) => record.status === "LATE"
      ).length;
      const excusedDays = studentAttendance.filter((record) =>
        ["EXCUSED", "MEDICAL_LEAVE", "AUTHORIZED_ABSENCE", "SCHOOL_ACTIVITY"].includes(
          record.status
        )
      ).length;

      const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

      let attendanceStatus: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR" | "CRITICAL" = "AVERAGE";
      if (attendanceRate >= 95) attendanceStatus = "EXCELLENT";
      else if (attendanceRate >= 90) attendanceStatus = "GOOD";
      else if (attendanceRate >= 80) attendanceStatus = "AVERAGE";
      else if (attendanceRate >= 70) attendanceStatus = "POOR";
      else attendanceStatus = "CRITICAL";

      return {
        studentId: studentClassroom.student.id,
        studentName: `${studentClassroom.student.firstName} ${studentClassroom.student.lastName}`,
        studentIdNumber: studentClassroom.student.studentId,
        totalDays,
        presentDays,
        absentDays,
        lateDays,
        excusedDays,
        attendanceRate: Math.round(attendanceRate * 100) / 100,
        attendanceStatus,
        recentAttendance: studentAttendance.slice(0, 5).map((record) => ({
          id: record.id,
          date: record.date,
          status: record.status,
          reason: record.reason,
          notes: record.notes,
          timeIn: record.timeIn,
        })),
      };
    });

    // Calculate overall statistics
    const totalStudents = studentStats.length;
    const totalDays = studentStats.reduce((sum, stat) => sum + stat.totalDays, 0);
    const totalPresentDays = studentStats.reduce((sum, stat) => sum + stat.presentDays, 0);
    const totalAbsentDays = studentStats.reduce((sum, stat) => sum + stat.absentDays, 0);
    const totalLateDays = studentStats.reduce((sum, stat) => sum + stat.lateDays, 0);
    const overallAttendanceRate = totalDays > 0 ? (totalPresentDays / totalDays) * 100 : 0;

    const statusCounts = {
      EXCELLENT: studentStats.filter((s) => s.attendanceStatus === "EXCELLENT").length,
      GOOD: studentStats.filter((s) => s.attendanceStatus === "GOOD").length,
      AVERAGE: studentStats.filter((s) => s.attendanceStatus === "AVERAGE").length,
      POOR: studentStats.filter((s) => s.attendanceStatus === "POOR").length,
      CRITICAL: studentStats.filter((s) => s.attendanceStatus === "CRITICAL").length,
    };

    return NextResponse.json({
      classroom: {
        id: classroom.id,
        className: classroom.className,
        grade: classroom.grade,
      },
      dateRange: {
        startDate,
        endDate,
      },
      overallStats: {
        totalStudents,
        totalDays,
        totalPresentDays,
        totalAbsentDays,
        totalLateDays,
        overallAttendanceRate: Math.round(overallAttendanceRate * 100) / 100,
        statusCounts,
      },
      studentStats,
    });
  } catch (error: any) {
    console.error("Server error:", error.stack);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
} 