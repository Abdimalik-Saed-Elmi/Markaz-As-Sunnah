import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ classroomId: string }> }
) {
  try {
    const { classroomId } = await params;

    // Get the classroom with its subjects
    const classroom = await prisma.classroom.findUnique({
      where: {
        id: classroomId,
      },
      include: {
        classroomSubjects: {
          where: {
            status: "ACTIVE",
          },
          include: {
            subject: true,
          },
        },
      },
    });

    if (!classroom) {
      return NextResponse.json(
        { error: "Classroom not found" },
        { status: 404 }
      );
    }

    // Extract and format the subjects
    const subjects = classroom.classroomSubjects.map(cs => ({
      id: cs.subject.id,
      subjectName: cs.subject.subjectName,
      subjectCode: cs.subject.subjectCode,
    }));

    return NextResponse.json(subjects);
  } catch (error) {
    console.error("Error fetching classroom subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch classroom subjects" },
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