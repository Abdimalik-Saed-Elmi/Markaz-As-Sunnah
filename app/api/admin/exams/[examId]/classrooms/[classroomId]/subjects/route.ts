import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ examId: string; classroomId: string }> }
) {
  try {
    const { examId, classroomId } = await params;

    // Get the exam classroom and its exam subjects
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

    // Extract and format the exam subjects
    const examSubjects = examClassroom.subjects.map(examSubject => ({
      id: examSubject.id, // This is the ExamSubject ID (not the Subject ID)
      subjectId: examSubject.classroomSubject.subject.id, // The actual Subject ID
      subjectName: examSubject.classroomSubject.subject.subjectName,
      subjectCode: examSubject.classroomSubject.subject.subjectCode,
      maxScore: examSubject.maxScore,
      passingScore: examSubject.passingScore,
    }));

    return NextResponse.json(examSubjects);
  } catch (error) {
    console.error("Error fetching exam subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch exam subjects" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ examId: string; classroomId: string }> }
) {
  try {
    const { examId, classroomId } = await params;
    const body = await request.json();

    // Validate request body
    if (!body.subjects || !Array.isArray(body.subjects)) {
      return NextResponse.json(
        { error: "Subjects array is required" },
        { status: 400 }
      );
    }

    // Find or create ExamClassroom
    const examClassroom = await prisma.examClassroom.findFirst({
      where: {
        examId,
        classroomId,
      },
    });

    if (!examClassroom) {
      return NextResponse.json(
        { error: "Exam classroom not found" },
        { status: 404 }
      );
    }

    // Get all classroom subjects for validation
    const classroomSubjects = await prisma.classroomSubject.findMany({
      where: {
        classroomId,
        status: "ACTIVE",
      },
      select: {
        id: true,
        subjectId: true,
      },
    });

    // Create exam subjects
    const examSubjects = await Promise.all(
      body.subjects.map(async (subject: { 
        classroomSubjectId: string;
        maxScore?: number;
        passingScore?: number;
      }) => {
        // Validate that the classroom subject exists
        const classroomSubject = classroomSubjects.find(
          cs => cs.id === subject.classroomSubjectId
        );

        if (!classroomSubject) {
          throw new Error(`Invalid classroom subject ID: ${subject.classroomSubjectId}`);
        }

        // Create or update exam subject
        return prisma.examSubject.upsert({
          where: {
            examClassroomId_classroomSubjectId: {
              examClassroomId: examClassroom.id,
              classroomSubjectId: subject.classroomSubjectId,
            },
          },
          create: {
            examClassroomId: examClassroom.id,
            classroomSubjectId: subject.classroomSubjectId,
            maxScore: subject.maxScore || 100,
            passingScore: subject.passingScore || 40,
          },
          update: {
            maxScore: subject.maxScore || 100,
            passingScore: subject.passingScore || 40,
          },
        });
      })
    );

    return NextResponse.json(examSubjects);
  } catch (error: any) {
    console.error("Error creating exam subjects:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create exam subjects" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}