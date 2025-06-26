import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { updateExamSchema, examIdSchema } from "@/app/validationSchema/exam/examSchema";

// PATCH: Update an existing exam
// PATCH: Update an existing exam
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;
console.log('body', body);
    // Validate the body with the update schema
    const validation = updateExamSchema.safeParse({ ...body, id });

    if (!validation.success) {
      console.log('Validation error:', validation.error.format());
      return NextResponse.json({ 
        error: 'Validation failed', 
        details: validation.error.format() 
      }, { status: 400 });
    }

    // Extract validated data
    const validData = validation.data;

    // Check if exam exists
    const existingExam = await prisma.exam.findUnique({
      where: { id },
    });

    if (!existingExam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    // Handle classroom assignments if provided
    let classroomsToAssign: { id: string }[] = [];
    if (validData.classrooms) {
      if (validData.classrooms === "all") {
        // Assign all classrooms
        classroomsToAssign = await prisma.classroom.findMany({
          select: { id: true },
        });
      } else if (Array.isArray(validData.classrooms)) {
        classroomsToAssign = validData.classrooms.map((id: string) => ({ id }));
      } else {
        // Handle possible single string classroom ID
        classroomsToAssign = [{ id: validData.classrooms as string }];
      }

      // Delete existing exam subjects and classroom associations
      await prisma.$transaction([
        prisma.examSubject.deleteMany({
          where: {
            examClassroom: {
              examId: id
            }
          }
        }),
        prisma.examClassroom.deleteMany({
          where: { examId: id }
        })
      ]);

      // Create new classroom associations
      for (const classroom of classroomsToAssign) {
        const examClassroom = await prisma.examClassroom.create({
          data: {
            examId: id,
            classroomId: classroom.id,
          },
        });

        // Create subjects for this classroom
        const classroomSubjects = await prisma.classroomSubject.findMany({
          where: {
            classroomId: classroom.id,
            status: "ACTIVE",
          },
        });

        await Promise.all(
          classroomSubjects.map((classroomSubject) =>
            prisma.examSubject.create({
              data: {
                examClassroomId: examClassroom.id,
                classroomSubjectId: classroomSubject.id,
                maxScore: validData.maxScore ?? 100,
                passingScore: validData.passingScore ?? 40,
              },
            })
          )
        );
      }
    }

    // Prepare update data, only including fields that were provided
    const updateData: any = {};
    
    if (validData.name) updateData.name = validData.name;
    if (validData.description !== undefined) updateData.description = validData.description;
    if (validData.status) updateData.status = validData.status;
    if (validData.examTypeId) updateData.examTypeId = validData.examTypeId;
    if (validData.academicYear) updateData.academicYear = validData.academicYear;
    if (validData.academicPeriodId) updateData.academicPeriodId = validData.academicPeriodId;
    
    // Handle date fields specially
    if (validData.startDate) updateData.startDate = new Date(validData.startDate);
    if (validData.endDate) {
      updateData.endDate = new Date(validData.endDate);
    } else if (validData.endDate === null) {
      updateData.endDate = null; // Explicitly set to null if null was provided
    }

    // Update the exam
    const updatedExam = await prisma.exam.update({
      where: { id },
      data: updateData,
      include: {
        classrooms: {
          include: {
            classroom: true,
            subjects: {
              include: {
                classroomSubject: {
                  include: {
                    subject: true,
                  }
                }
              }
            }
          }
        },
        examType: true,
        AcademicPeriod: true,
      }
    });

    return NextResponse.json(updatedExam, { status: 200 });
  } catch (error) {
    console.error("Error updating exam:", error);
    return NextResponse.json(
      { error: "Failed to update exam", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}


// DELETE: Delete an exam
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = examIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if exam exists
    const existingExam = await prisma.exam.findUnique({
      where: { id },
    });

    if (!existingExam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    // Delete exam subjects and classroom associations first
    await prisma.$transaction([
      prisma.examSubject.deleteMany({
        where: {
          examClassroom: {
            examId: id
          }
        }
      }),
      prisma.examClassroom.deleteMany({
        where: { examId: id }
      }),
      prisma.exam.delete({
        where: { id }
      })
    ]);

    return NextResponse.json(
      { message: "Exam deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting exam:", error);
    return NextResponse.json(
      { error: "Failed to delete exam" },
      { status: 500 }
    );
  }
}

// GET: Retrieve a specific exam by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const exam = await prisma.exam.findUnique({
      where: { id },
      include: {
        examType: true,
        classrooms: {
          include: {
            classroom: true,
            subjects: {
              include: {
                classroomSubject: {
                  include: {
                    subject: true,
                  }
                }
              }
            }
          }
        },
        AcademicPeriod: true,
      },
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    return NextResponse.json(exam);
  } catch (error) {
    console.error("Error fetching exam:", error);
    return NextResponse.json(
      { error: "Error fetching exam details" },
      { status: 500 }
    );
  }
}
