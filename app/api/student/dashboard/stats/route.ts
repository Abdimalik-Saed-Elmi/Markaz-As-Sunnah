import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get student ID from user
    const student = await prisma.student.findFirst({
      where: {
        users: {
          some: { id: session.user.id }
        }
      }
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Get total exams assigned to student
    const totalExams = await prisma.examClassroom.count({
      where: {
        classroom: {
          StudentClassroom: {
            some: {
              studentId: student.id
            }
          }
        }
      }
    });

    // Get completed exams (exams with results)
    const completedExams = await prisma.examResult.count({
      where: {
        studentId: student.id
      }
    });

    // Get average score
    const examResults = await prisma.examResult.findMany({
      where: {
        studentId: student.id
      },
      select: {
        score: true
      }
    });

    const averageScore = examResults.length > 0 
      ? examResults.reduce((acc, result) => acc + result.score, 0) / examResults.length
      : 0;

    // Get attendance rate for current semester
    const currentDate = new Date();
    const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
    
    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        studentId: student.id,
        date: {
          gte: startOfYear
        }
      }
    });

    const totalAttendanceDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(record => record.status === 'PRESENT').length;
    const attendanceRate = totalAttendanceDays > 0 ? (presentDays / totalAttendanceDays) * 100 : 0;

    // Get upcoming exams (next 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const upcomingExams = await prisma.examClassroom.count({
      where: {
        classroom: {
          StudentClassroom: {
            some: {
              studentId: student.id
            }
          }
        },
        exam: {
          startDate: {
            gte: new Date(),
            lte: thirtyDaysFromNow
          }
        }
      }
    });

    // Get pending assignments (placeholder - can be expanded later)
    const pendingAssignments = 0;

    return NextResponse.json({
      totalExams,
      completedExams,
      averageScore,
      attendanceRate,
      upcomingExams,
      pendingAssignments
    });

  } catch (error) {
    console.error("Error fetching student dashboard stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 