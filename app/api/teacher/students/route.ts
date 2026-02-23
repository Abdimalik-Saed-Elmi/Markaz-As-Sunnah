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

    // Get active academic period
    const activePeriod = await prisma.academicPeriod.findFirst({
      where: { status: "ACTIVE" }
    });

    if (!activePeriod) {
      return NextResponse.json({ error: "No active academic period" }, { status: 400 });
    }

    // Get students in teacher's classes
    const students = await prisma.student.findMany({
      where: {
        studentClassroom: {
          some: {
            classroom: {
              classroomSubjects: {
                some: {
                  teacherId: teacher.id
                }
              },
              academicPeriodId: activePeriod.id
            }
          }
        }
      },
      include: {
        studentClassroom: {
          where: {
            classroom: {
              classroomSubjects: {
                some: {
                  teacherId: teacher.id
                }
              },
              academicPeriodId: activePeriod.id
            }
          },
          include: {
            classroom: true
          }
        }
      },
      orderBy: {
        firstName: 'asc'
      }
    });

    // Transform data for frontend
    const transformedStudents = students.map(student => ({
      id: student.id,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      classroomName: student.studentClassroom[0]?.classroom.className || 'Unknown Class'
    }));

    return NextResponse.json(transformedStudents);

  } catch (error) {
    console.error("Error fetching teacher students:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 