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

    // Get exam results
    const results = await prisma.examResult.findMany({
      where: whereClause,
      include: {
        examSubject: {
          include: {
            classroomSubject: {
              include: {
                subject: true
              }
            },
            examClassroom: {
              include: {
                exam: {
                  include: {
                    examType: true,
                    AcademicPeriod: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        submittedAt: 'desc'
      }
    });

    return NextResponse.json(results);

  } catch (error) {
    console.error("Error fetching student results:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 