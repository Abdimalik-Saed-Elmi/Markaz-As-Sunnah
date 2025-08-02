import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { z } from "zod";

const updateGradeSchema = z.object({
  score: z.number().min(0).max(100),
  comments: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    const { id } = await params;
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get teacher ID from user
    const teacherUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { teacher: true }
    });

    if (!teacherUser?.teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const body = await request.json();
    const validation = updateGradeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.errors },
        { status: 400 }
      );
    }

    // Verify the exam result belongs to a teacher's exam
    const examResult = await prisma.examResult.findFirst({
      where: {
        id: id,
        examSubject: {
          examClassroom: {
            classroom: {
              classroomSubjects: {
                some: {
                  teacherId: teacherUser.teacher.id
                }
              }
            }
          }
        }
      }
    });

    if (!examResult) {
      return NextResponse.json({ error: "Exam result not found" }, { status: 404 });
    }

    // Update the exam result
    const updatedResult = await prisma.examResult.update({
      where: {
        id: id
      },
      data: {
        score: validation.data.score,
        remarks: validation.data.comments,
        isPassed: validation.data.score >= 40
      }
    });

    return NextResponse.json({
      message: "Grade updated successfully",
      examResult: updatedResult
    });

  } catch (error) {
    console.error("Error updating exam grade:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 