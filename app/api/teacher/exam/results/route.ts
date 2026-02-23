import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { z } from "zod";

const addExamResultSchema = z.object({
  examSubjectId: z.string().min(1, 'Exam subject ID is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  score: z.number().min(0).max(100),
  grade: z.string().optional(),
  remarks: z.string().optional(),
});

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const validation = addExamResultSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.errors },
        { status: 400 }
      );
    }

    // Verify the exam subject belongs to a teacher's class
    const examSubject = await prisma.examSubject.findFirst({
      where: {
        id: validation.data.examSubjectId,
        examClassroom: {
          classroom: {
            classroomSubjects: {
              some: {
                teacherId: teacher.id
              }
            }
          }
        }
      },
      include: {
        examClassroom: {
          include: {
            classroom: true
          }
        }
      }
    });

    if (!examSubject) {
      return NextResponse.json({ error: "Exam subject not found or not assigned to you" }, { status: 404 });
    }

    // Check if result already exists
    const existingResult = await prisma.examResult.findFirst({
      where: {
        examSubjectId: validation.data.examSubjectId,
        studentId: validation.data.studentId
      }
    });

    if (existingResult) {
      return NextResponse.json({ error: "Exam result already exists for this student" }, { status: 409 });
    }

    // Create the exam result
    const examResult = await prisma.examResult.create({
      data: {
        examSubjectId: validation.data.examSubjectId,
        studentId: validation.data.studentId,
        score: validation.data.score,
        grade: validation.data.grade,
        remarks: validation.data.remarks,
        teacherId: teacher.id,
        isPassed: validation.data.score >= examSubject.passingScore
      }
    });

    return NextResponse.json({
      message: "Exam result added successfully",
      examResult
    }, { status: 201 });

  } catch (error) {
    console.error("Error adding exam result:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 