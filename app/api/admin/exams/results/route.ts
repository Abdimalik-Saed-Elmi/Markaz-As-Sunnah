import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    


    const body = await request.json();
    const { examId, classroomId, studentId, subjectId, score, remarks } = body;

    if (!examId || !classroomId || !studentId || !subjectId || score === undefined) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    console.log('body', body);
    // Find the exam subject
    const examSubject = await prisma.examSubject.findFirst({
      where: {
        examClassroom: {
          examId: examId,
          classroomId: classroomId,
        },
        classroomSubject: {
          subjectId: subjectId,
        },
      },
    });

    if (!examSubject) {
      return new NextResponse("Exam subject not found", { status: 405 });
    }

    // Get the teacher ID from the classroom subject
    const classroomSubject = await prisma.classroomSubject.findFirst({
      where: {
        classroomId: classroomId,
        subjectId: subjectId,
      },
    });

    if (!classroomSubject) {
      return new NextResponse("Classroom subject not found", { status: 404 });
    }
    // Check if the result already exists for this student in the same exam and subject
    const existingResult = await prisma.examResult.findFirst({
      where: {
      examSubject: {
        examClassroom: {
        examId: examId,
        },
        classroomSubject: {
        subjectId: subjectId,
        },
      },
      studentId: studentId,
      },
      include: {
      examSubject: {
        include: {
        examClassroom: true,
        classroomSubject: true,
        },
      },
      },
    });

    if (existingResult) {
      return new NextResponse("Result already exists for this student and subject in this exam", { status: 409 });
    }
    // Create the exam result
    const result = await prisma.examResult.create({
      data: {
        examSubjectId: examSubject.id,
        studentId: studentId,
        score: score,
        remarks: remarks,
        teacherId: classroomSubject.teacherId,
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[ADMIN_EXAM_RESULTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 