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
    const subject = searchParams.get("subject");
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

    // Build date filter for exams and attendance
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

    // Get performance data for each student
    const studentPerformanceData = await Promise.all(
      students.map(async (student) => {
        // Get student's current classroom and grade
        const currentClassroom = student.studentClassroom.find(
          (sc) => sc.classroom.status === "ACTIVE"
        );
        const studentGrade = currentClassroom?.classroom.grade.gradeName || "Unknown";

        // Filter by grade if specified
        if (grade && grade !== "all" && studentGrade !== grade) {
          return null;
        }

        // Get exam results for this student
        const examResults = await prisma.examResult.findMany({
          where: {
            studentId: student.id,
            ...(dateRange !== "all" && { submittedAt: dateFilter }),
          },
          include: {
            examSubject: {
              include: {
                classroomSubject: {
                  include: {
                    subject: true,
                    classroom: true,
                  },
                },
                examClassroom: {
                  include: {
                    exam: true,
                  },
                },
              },
            },
          },
        });

        // Get attendance records
        const attendanceRecords = await prisma.attendance.findMany({
          where: {
            studentId: student.id,
            ...(dateRange !== "all" && { date: dateFilter }),
          },
        });


        // Calculate attendance rate
        const totalAttendanceDays = attendanceRecords.length;
        const presentDays = attendanceRecords.filter(
          (att) => att.status === "PRESENT"
        ).length;
        const attendanceRate = totalAttendanceDays > 0 ? (presentDays / totalAttendanceDays) * 100 : 0;

        // Group exam results by subject
        const subjectPerformance: any = {};
        examResults.forEach((result) => {
          const subjectId = result.examSubject.classroomSubject.subject.id;
          const subjectName = result.examSubject.classroomSubject.subject.subjectName;
          const subjectCode = result.examSubject.classroomSubject.subject.subjectCode;

          if (!subjectPerformance[subjectId]) {
            subjectPerformance[subjectId] = {
              subjectId,
              subjectName,
              subjectCode,
              scores: [],
              examCount: 0,
            };
          }

          const percentage = (result.score / result.examSubject.maxScore) * 100;
          subjectPerformance[subjectId].scores.push(percentage);
          subjectPerformance[subjectId].examCount++;
        });

        // Calculate subject averages
        const subjects = Object.values(subjectPerformance).map((subject: any) => ({
          subjectId: subject.subjectId,
          subjectName: subject.subjectName,
          subjectCode: subject.subjectCode,
          averageScore: subject.scores.length > 0 
            ? subject.scores.reduce((a: number, b: number) => a + b, 0) / subject.scores.length 
            : 0,
          examCount: subject.examCount,
          highestScore: subject.scores.length > 0 ? Math.max(...subject.scores) : 0,
          lowestScore: subject.scores.length > 0 ? Math.min(...subject.scores) : 0,
          recentExams: examResults
            .filter((result) => result.examSubject.classroomSubject.subject.id === subject.subjectId)
            .slice(0, 5)
            .map((result) => ({
              id: result.id,
              examName: result.examSubject.examClassroom.exam.name,
              examDate: result.submittedAt,
              score: result.score,
              maxScore: result.examSubject.maxScore,
              percentage: (result.score / result.examSubject.maxScore) * 100,
              grade: result.grade || "N/A",
              isPassed: result.isPassed || false,
            })),
        }));

        // Filter by subject if specified
        if (subject && subject !== "all") {
          const hasSubject = subjects.some((s: any) => s.subjectName === subject);
          if (!hasSubject) {
            return null;
          }
        }

        // Calculate overall average
        const allScores = subjects.flatMap((s: any) => s.scores || []);
        const overallAverage = allScores.length > 0 
          ? allScores.reduce((a: number, b: number) => a + b, 0) / allScores.length 
          : 0;

        return {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          studentId: student.studentId,
          email: student.email,
          grade: studentGrade,
          subjects,
          overallAverage: Math.round(overallAverage * 100) / 100,
          attendanceRate: Math.round(attendanceRate * 100) / 100,
          examCount: examResults.length,
        };
      })
    );

    // Filter out null values and get total count
    const filteredData = studentPerformanceData.filter(Boolean);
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
    console.error("Error fetching student performance data:", error);
    return NextResponse.json(
      { error: "Failed to fetch student performance data" },
      { status: 500 }
    );
  }
} 