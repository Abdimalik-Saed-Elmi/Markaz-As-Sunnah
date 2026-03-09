import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { getEffectiveBranchId } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";
import prisma from "@/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const branchIdParam = searchParams.get("branchId");
    const branchId = branchIdParam || getEffectiveBranchId(request, session as SessionWithBranch);
    const search = searchParams.get("search");
    const grade = searchParams.get("grade");
    const status = searchParams.get("status");
    const dateRange = searchParams.get("dateRange");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    // Build where conditions for students (branch-scoped when in institution context)
    const studentWhere: Record<string, unknown> = { ...(branchId && { branchId }) };
    if (search) {
      studentWhere.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { studentId: { contains: search, mode: "insensitive" } },
      ];
    }

    // Get students with their basic info
    const students = await prisma.student.findMany({
      where: studentWhere,
      include: {
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true,
              },
            },
          },
        },
      },
      skip,
      take: limit,
    });

    // Build date filter for attendance
    let dateFilter: any = {};
    if (dateRange) {
      const now = new Date();
      switch (dateRange) {
        case "this_month":
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth(), 1),
            lte: new Date(now.getFullYear(), now.getMonth() + 1, 0),
          };
          break;
        case "last_month":
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
            lte: new Date(now.getFullYear(), now.getMonth(), 0),
          };
          break;
        case "this_semester":
          // Assuming semester is 6 months
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth() - 6, 1),
            lte: now,
          };
          break;
      }
    }

    // Process attendance data for each student
    const attendanceData = await Promise.all(
      students.map(async (student) => {
        // Get student's current classroom and grade
        const currentClassroom = student.studentClassroom.find(
          (sc: any) => sc.classroom.status === "ACTIVE"
        );
        const studentGrade = currentClassroom?.classroom.grade.gradeName || "Unknown";

        // Filter by grade if specified
        if (grade && grade !== "all" && studentGrade !== grade) {
          return null;
        }

        // Get attendance records for this student
        const attendanceRecords = await prisma.attendance.findMany({
          where: {
            studentId: student.id,
            ...(dateRange !== "all" && { date: dateFilter }),
          },
          include: {
            classroom: true,
          },
          orderBy: {
            date: "desc",
          },
        });

        // Calculate attendance statistics
        const totalDays = attendanceRecords.length;
        const presentDays = attendanceRecords.filter((att) => att.status === "PRESENT").length;
        const absentDays = attendanceRecords.filter((att) => att.status === "ABSENT").length;
        const lateDays = attendanceRecords.filter((att) => att.status === "LATE").length;
        const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

        // Determine attendance status
        let attendanceStatus: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR" | "CRITICAL" = "AVERAGE";
        if (attendanceRate >= 95) {
          attendanceStatus = "EXCELLENT";
        } else if (attendanceRate >= 90) {
          attendanceStatus = "GOOD";
        } else if (attendanceRate >= 80) {
          attendanceStatus = "AVERAGE";
        } else if (attendanceRate >= 70) {
          attendanceStatus = "POOR";
        } else {
          attendanceStatus = "CRITICAL";
        }

        // Filter by status if specified
        if (status && status !== "all" && attendanceStatus !== status) {
          return null;
        }

        // Group attendance by subject
        const subjectAttendance: any = {};
        attendanceRecords.forEach((record) => {
          const subjectId = record.classroom.id;
          const subjectName = record.classroom.className;

          if (!subjectAttendance[subjectId]) {
            subjectAttendance[subjectId] = {
              subjectId,
              subjectName,
              totalDays: 0,
              presentDays: 0,
              absentDays: 0,
              lateDays: 0,
            };
          }

          subjectAttendance[subjectId].totalDays++;
          if (record.status === "PRESENT") {
            subjectAttendance[subjectId].presentDays++;
          } else if (record.status === "ABSENT") {
            subjectAttendance[subjectId].absentDays++;
          } else if (record.status === "LATE") {
            subjectAttendance[subjectId].lateDays++;
          }
        });

        // Calculate subject attendance rates
        const subjects = Object.values(subjectAttendance).map((subject: any) => ({
          subjectId: subject.subjectId,
          subjectName: subject.subjectName,
          totalDays: subject.totalDays,
          presentDays: subject.presentDays,
          absentDays: subject.absentDays,
          lateDays: subject.lateDays,
          attendanceRate: subject.totalDays > 0 ? (subject.presentDays / subject.totalDays) * 100 : 0,
        }));

        // Get recent attendance records
        const recentAttendance = attendanceRecords.slice(0, 10).map((record) => ({
          id: record.id,
          date: record.date,
          status: record.status,
          subject: record.classroom.className,
          reason: record.reason,
          notes: record.notes,
        }));

        return {
          id: student.id,
          studentId: student.studentId,
          studentName: `${student.firstName} ${student.lastName}`,
          studentEmail: student.email,
          grade: studentGrade,
          totalDays,
          presentDays,
          absentDays,
          lateDays,
          attendanceRate: Math.round(attendanceRate * 100) / 100,
          attendanceStatus,
          recentAttendance,
          subjects,
        };
      })
    );

    // Filter out null values and get total count
    const filteredData = attendanceData.filter(Boolean);
    const totalCount = await prisma.student.count({ where: studentWhere });

    return NextResponse.json({
      data: filteredData,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching attendance data:", error);
    return NextResponse.json(
      { error: "Failed to fetch attendance data" },
      { status: 500 }
    );
  }
} 