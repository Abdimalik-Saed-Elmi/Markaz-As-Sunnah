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
    if ((session.user as { role?: string }).role !== "student") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get student ID from user
    const student = await prisma.student.findFirst({
      where: {
        users: {
          some: { id: session.user.id }
        }
      }
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Get all exams assigned to the student's classrooms
    const examClassrooms = await prisma.examClassroom.findMany({
      where: {
        classroom: {
          StudentClassroom: {
            some: {
              studentId: student.id
            }
          }
        }
      },
      include: {
        exam: {
          include: {
            examType: true,
            AcademicPeriod: true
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
      },
      orderBy: {
        exam: {
          startDate: 'desc'
        }
      }
    });

    // Process exams to include status and completion info
    const exams = await Promise.all(
      examClassrooms.map(async (examClassroom) => {
        const now = new Date();
        const examDate = new Date(examClassroom.exam.startDate);
        
        // Determine exam status
        let status: 'upcoming' | 'ongoing' | 'completed';
        if (examDate > now) {
          status = 'upcoming';
        } else if (examDate <= now && examDate >= new Date(now.getTime() - 24 * 60 * 60 * 1000)) {
          status = 'ongoing';
        } else {
          status = 'completed';
        }

        // Count completed subjects for this student
        const completedSubjects = await prisma.examResult.count({
          where: {
            studentId: student.id,
            examSubject: {
              examClassroomId: examClassroom.id
            }
          }
        });

        return {
          id: examClassroom.exam.id,
          name: examClassroom.exam.name,
          description: examClassroom.exam.description,
          examDate: examClassroom.exam.startDate,
          duration: 120, // Default duration in minutes
          status,
          examType: examClassroom.exam.examType,
          AcademicPeriod: examClassroom.exam.AcademicPeriod,
          subjects: examClassroom.subjects.map(es => ({
            id: es.classroomSubject.subject.id,
            name: es.classroomSubject.subject.subjectName,
            examSubject: {
              id: es.id,
              passingScore: es.passingScore
            }
          })),
          totalSubjects: examClassroom.subjects.length,
          completedSubjects
        };
      })
    );

    return NextResponse.json(exams);

  } catch (error) {
    console.error("Error fetching student exams:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 