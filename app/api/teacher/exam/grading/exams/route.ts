import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the teacher user
    const teacherUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { teacher: true }
    });

    if (!teacherUser?.teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 403 });
    }

    // Get all exams that have subjects assigned to this teacher
    const exams = await prisma.exam.findMany({
      where: {
        classrooms: {
          some: {
            subjects: {
              some: {
                classroomSubject: {
                  teacherId: teacherUser.teacher.id
                }
              }
            }
          }
        }
      },
      include: {
        examType: true,
        AcademicPeriod: true,
        classrooms: {
          include: {
            classroom: {
              include: {
                grade: true
              }
            },
            subjects: {
              where: {
                classroomSubject: {
                  teacherId: teacherUser.teacher.id
                }
              },
              include: {
                classroomSubject: {
                  include: {
                    subject: true,
                    classroom: {
                      include: {
                        grade: true
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Transform the data to a more usable format
    const transformedExams = exams.map(exam => ({
      id: exam.id,
      name: exam.name,
      description: exam.description,
      examType: exam.examType.name,
      academicPeriod: exam.AcademicPeriod.academicYear,
      term: exam.AcademicPeriod.term,
      status: exam.status,
      startDate: exam.startDate,
      endDate: exam.endDate,
      subjects: exam.classrooms.flatMap(examClass => 
        examClass.subjects.map(examSubject => ({
          id: examSubject.id,
          subjectName: examSubject.classroomSubject.subject.subjectName,
          subjectCode: examSubject.classroomSubject.subject.subjectCode,
          className: examSubject.classroomSubject.classroom.className,
          gradeName: examSubject.classroomSubject.classroom.grade.gradeName,
          maxScore: examSubject.maxScore,
          passingScore: examSubject.passingScore,
          classroomId: examSubject.classroomSubject.classroomId,
          subjectId: examSubject.classroomSubject.subjectId
        }))
      )
    }));

    return NextResponse.json(transformedExams, { status: 200 });
  } catch (error) {
    console.error("Error fetching teacher exams:", error);
    return NextResponse.json(
      { error: "Failed to fetch exams" },
      { status: 500 }
    );
  }
} 