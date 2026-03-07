import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { getEffectiveBranchId, requireBranchIdForRole } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const forbidden = requireBranchIdForRole(session);
    if (forbidden) return forbidden;

    const scopeAll = request.nextUrl.searchParams.get("scope") === "all";
    const branchId = scopeAll ? null : getEffectiveBranchId(request, session as SessionWithBranch);

    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const upcomingExams = await prisma.exam.findMany({
      where: {
        startDate: {
          gte: new Date(),
          lte: thirtyDaysFromNow
        },
        status: {
          in: ['SCHEDULED', 'DRAFT']
        },
        ...(branchId && { branchId })
      },
      include: {
        examType: true,
        classrooms: {
          include: {
            classroom: {
              include: {
                grade: true
              }
            },
            subjects: {
              include: {
                classroomSubject: {
                  include: {
                    subject: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        startDate: 'asc'
      },
      take: 10
    });

    const formattedExams = upcomingExams.map(exam => {
      const subjects = exam.classrooms.flatMap(ec => 
        ec.subjects.map(es => es.classroomSubject.subject.subjectName)
      );
      
      const grades = exam.classrooms.map(ec => 
        ec.classroom.grade.gradeName
      );

      return {
        id: exam.id,
        name: exam.name,
        date: exam.startDate,
        grade: grades.join(', '),
        subjects: [...new Set(subjects)] // Remove duplicates
      };
    });

    return NextResponse.json(formattedExams);

  } catch (error) {
    console.error("Error fetching upcoming exams:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 