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

    const { searchParams } = new URL(request.url);
    const periodId = searchParams.get('periodId');

    // Build where clause for exam results
    const whereClause: any = {
      studentId: student.id
    };

    // Add period filter if provided
    if (periodId) {
      whereClause.examSubject = {
        examClassroom: {
          exam: {
            academicPeriodId: periodId
          }
        }
      };
    }

    // Get all exam results for the student
    const results = await prisma.examResult.findMany({
      where: whereClause,
      select: {
        score: true,
        examSubject: {
          select: {
            passingScore: true
          }
        }
      }
    });

    // Calculate statistics
    const totalExams = results.length;
    const scores = results.map(r => r.score);
    const averageScore = totalExams > 0 ? scores.reduce((acc, score) => acc + score, 0) / totalExams : 0;
    const highestScore = totalExams > 0 ? Math.max(...scores) : 0;
    const lowestScore = totalExams > 0 ? Math.min(...scores) : 0;

    // Calculate pass/fail statistics
    const passedExams = results.filter(r => r.score >= r.examSubject.passingScore).length;
    const failedExams = totalExams - passedExams;
    const passRate = totalExams > 0 ? (passedExams / totalExams) * 100 : 0;

    return NextResponse.json({
      totalExams,
      averageScore,
      highestScore,
      lowestScore,
      passedExams,
      failedExams,
      passRate
    });

  } catch (error) {
    console.error("Error fetching student results summary:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 