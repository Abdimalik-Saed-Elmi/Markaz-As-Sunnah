import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ examId: string; classroomId: string; studentId: string }> }
) {
  try {
    const { examId, classroomId, studentId } = await params;

    // Get the exam classroom
    const examClassroom = await prisma.examClassroom.findFirst({
      where: {
        examId,
        classroomId,
      },
      include: {
        subjects: {
          include: {
            classroomSubject: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
    });

    if (!examClassroom) {
      return NextResponse.json(
        { error: "Exam classroom not found" },
        { status: 404 }
      );
    }

    // Get existing results for this student and exam subjects
    const existingResults = await Promise.all(
      examClassroom.subjects.map(async (examSubject) => {
        const result = await prisma.examResult.findFirst({
          where: {
            examSubjectId: examSubject.id,
            studentId,
          },
        });

        return {
          examSubjectId: examSubject.id,
          subjectId: examSubject.classroomSubject.subject.id,
          subjectName: examSubject.classroomSubject.subject.subjectName,
          subjectCode: examSubject.classroomSubject.subject.subjectCode,
          score: result?.score || null,
          remarks: result?.remarks || null,
          isPassed: result?.isPassed || null,
          submittedAt: result?.submittedAt || null,
        };
      })
    );

    return NextResponse.json(existingResults);
  } catch (error) {
    console.error("Error fetching existing results:", error);
    return NextResponse.json(
      { error: "Failed to fetch existing results" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 