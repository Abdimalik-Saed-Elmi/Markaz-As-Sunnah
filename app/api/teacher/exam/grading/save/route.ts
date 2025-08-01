import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { grades } = body;

    if (!grades || !Array.isArray(grades)) {
      return NextResponse.json({ error: "Grades array is required" }, { status: 400 });
    }

    // Get the teacher user
    const teacherUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { teacher: true }
    });

    if (!teacherUser?.teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Validate and update each grade
    const updatedResults = await Promise.all(
      grades.map(async (grade: { examResultId: string; score: number; comments?: string }) => {
        const { examResultId, score, comments } = grade;

        // Verify the exam result exists and teacher has permission to grade it
        const examResult = await prisma.examResult.findFirst({
          where: {
            id: examResultId,
            examSubject: {
              examClassroom: {
                classroom: {
                  classroomSubjects: {
                    some: {
                      teacherId: teacherUser.teacher!.id
                    }
                  }
                }
              }
            }
          }
        });

        if (!examResult) {
          throw new Error(`Exam result ${examResultId} not found or access denied`);
        }

        // Update the exam result
        const updatedResult = await prisma.examResult.update({
          where: { id: examResultId },
          data: {
            score: score,
            remarks: comments || null,
            isPassed: score >= 40 // Assuming 40% is passing score
          }
        });

        return updatedResult;
      })
    );

    return NextResponse.json({
      message: "Grades saved successfully",
      updatedCount: updatedResults.length
    }, { status: 200 });

  } catch (error) {
    console.error("Error saving grades:", error);
    return NextResponse.json(
      { error: "Failed to save grades" },
      { status: 500 }
    );
  }
} 