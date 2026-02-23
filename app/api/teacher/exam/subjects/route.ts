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

    // Get teacher ID from user
    const teacher = await prisma.teacher.findFirst({
      where: {
        users: {
          some: { id: session.user.id }
        }
      }
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Get exam subjects for teacher's classes
    const examSubjects = await prisma.examSubject.findMany({
      where: {
        examClassroom: {
          classroom: {
            classroomSubjects: {
              some: {
                teacherId: teacher.id
              }
            }
          }
        }
      },
      include: {
        examClassroom: {
          include: {
            exam: true,
            classroom: true
          }
        },
        classroomSubject: {
          include: {
            subject: true
          }
        }
      },
      orderBy: {
        examClassroom: {
          exam: {
            startDate: 'desc'
          }
        }
      }
    });

    // Transform data for frontend
    const transformedSubjects = examSubjects.map(subject => ({
      id: subject.id,
      examName: subject.examClassroom.exam.name,
      subjectName: subject.classroomSubject.subject.subjectName,
      classroomName: subject.examClassroom.classroom.className,
      maxScore: subject.maxScore,
      passingScore: subject.passingScore,
      examId: subject.examClassroom.exam.id,
      classroomId: subject.examClassroom.classroom.id
    }));

    return NextResponse.json(transformedSubjects);

  } catch (error) {
    console.error("Error fetching teacher exam subjects:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 