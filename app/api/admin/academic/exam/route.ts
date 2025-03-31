import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createExamSchema } from "@/app/validationSchema/exam/examSchema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createExamSchema.safeParse(body);

   

    // Handle "all" classrooms selection
    let classroomIds: string[] = [];
    if (body.classrooms === 'all') {
      const allClassrooms = await prisma.classroom.findMany({
        select: { id: true }
      });
      classroomIds = allClassrooms.map(c => c.id);
    } else if (Array.isArray(body.classrooms)) {
      classroomIds = body.classrooms;
    }

    if (classroomIds.length === 0) {
      return NextResponse.json(
        { error: "No classrooms selected" },
        { status: 400 }
      );
    }

    // Create exam with transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the main exam without maxScore and passingScore (they don't exist on Exam model)
      const exam = await tx.exam.create({
        data: {
          name: body.name,
          description: body.description,
          examTypeId: body.examTypeId,
          startDate: new Date(body.startDate),
          endDate: body.endDate ? new Date(body.endDate) : undefined,
          status: body.status || "DRAFT",
        }
      });

      // 2. Create classroom connections with their subjects
      for (const classroomId of classroomIds) {
        // Get all subjects for the classroom
        const classroomSubjects = await tx.classroomSubject.findMany({
          where: { classroomId },
          select: { id: true }
        });

        // Create exam classroom connection
        const examClassroom = await tx.examClassroom.create({
          data: {
            examId: exam.id,
            classroomId
          }
        });

        // Create exam subjects for each classroom subject
        await Promise.all(classroomSubjects.map(subject => 
          tx.examSubject.create({
            data: {
              examClassroomId: examClassroom.id,
              classroomSubjectId: subject.id,
              maxScore: body.maxScore || 100,
              passingScore: body.passingScore || 40
            }
          })
        ));
      }

      return exam;
    });

    // Fetch the complete exam data with relationships
    const createdExam = await prisma.exam.findUnique({
      where: { id: result.id },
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
                    subject: true,
                    teacher: true
                  }
                }
              }
            }
          }
        }
      }
    });

    return NextResponse.json(createdExam, { status: 201 });
  } catch (error) {
    console.error("Error creating exam:", error);
    return NextResponse.json(
      { error: "Failed to create exam" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const classroomId = searchParams.get("classroomId");
    const status = searchParams.get("status");

    const where: any = {};
    if (classroomId) {
      where.classrooms = {
        some: { classroomId }
      };
    }
    if (status) where.status = status;

    const exams = await prisma.exam.findMany({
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
      orderBy: { startDate: "desc" }
    });

    return NextResponse.json(exams, { status: 200 });
  } catch (error) {
    console.error("Error fetching exams:", error);
    return NextResponse.json(
      { error: "Failed to fetch exams" },
      { status: 500 }
    );
  }
}