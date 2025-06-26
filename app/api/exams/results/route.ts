import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import AuthOptions from "../../auth/[...nextauth]/AuthOptions";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { examId, classroomId, studentId, subjectId, score, remarks } = body;

    // Validate required fields
    if (!examId || !classroomId || !studentId || !subjectId || score === undefined) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    // Get the exam subject
    const examSubject = await prisma.examSubject.findFirst({
      where: {
        examClassroom: {
          examId,
          classroomId,
        },
        classroomSubject: {
          subjectId,
        },
      },
    });

    if (!examSubject) {
      return new NextResponse("Exam subject not found", { status: 404 });
    }

    // Create or update the exam result
    const result = await prisma.examResult.upsert({
      where: {
        examSubjectId_studentId: {
          examSubjectId: examSubject.id,
          studentId,
        },
      },
      update: {
        score,
        remarks,
        isPassed: score >= examSubject.passingScore,
      },
      create: {
        examSubjectId: examSubject.id,
        studentId,
        score,
        remarks,
        isPassed: score >= examSubject.passingScore,
        teacherId: session.user.id, // Assuming the teacher is submitting the result
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[EXAM_RESULTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {

    const { searchParams } = new URL(req.url);
    const examId = searchParams.get("examId");
    const classroomId = searchParams.get("classroomId");
    const studentId = searchParams.get("studentId");

    if (!examId || !classroomId) {
      return new NextResponse("Missing required parameters", { status: 400 });
    }

    const results = await prisma.examResult.findMany({
      where: {
        examSubject: {
          examClassroom: {
            examId,
            classroomId,
          },
        },
        ...(studentId && { studentId }),
      },
      include: {
        student: true,
        examSubject: {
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

    return NextResponse.json(results);
  } catch (error) {
    console.error("[EXAM_RESULTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 