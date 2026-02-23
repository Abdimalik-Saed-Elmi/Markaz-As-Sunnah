import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { z } from "zod";

const teacherExamSchema = z.object({
  name: z.string().min(1, 'Exam name is required'),
  description: z.string().optional(),
  examTypeId: z.string().min(1, 'Exam type is required'),
  academicPeriodId: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  status: z.enum(['DRAFT', 'SCHEDULED']).default('DRAFT'),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get teacher ID from user
    const teacher = await prisma.teacher.findFirst({
      where: {
        users: {
          some: { id: session.user.id }
        }
      }
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Get teacher's exams
    const exams = await prisma.exam.findMany({
      where: {
        classrooms: {
          some: {
            classroom: {
              classroomSubjects: {
                some: {
                  teacherId: teacher.id
                }
              }
            }
          }
        }
      },
      include: {
        examType: true,
        AcademicPeriod: true,
        classrooms: {
          include: {
            classroom: {
              include: {
                StudentClassroom: {
                  include: {
                    student: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Transform data to include calculated fields
    const transformedExams = exams.map(exam => {
      const totalStudents = exam.classrooms.reduce((acc, examClass) => {
        return acc + examClass.classroom.StudentClassroom.length;
      }, 0);

      // TODO: Implement when exam results system is ready
      const gradedStudents = 0;
      const averageScore = 0;

      return {
        ...exam,
        totalStudents,
        gradedStudents,
        averageScore
      };
    });

    return NextResponse.json(transformedExams);

  } catch (error) {
    console.error("Error fetching teacher exams:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { error: "Teachers cannot create exams. Only admins can create exams." },
    { status: 403 }
  );
} 