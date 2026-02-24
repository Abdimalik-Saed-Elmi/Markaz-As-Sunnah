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
      return NextResponse.json([], { status: 200 });
    }

    // Get recent activities (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activities: any[] = [];

    // Get recent exam results
    const recentExamResults = await prisma.examResult.findMany({
      where: {
        studentId: student.id,
        submittedAt: {
          gte: thirtyDaysAgo
        }
      },
      orderBy: {
        submittedAt: 'desc'
      },
      take: 10,
      include: {
        examSubject: {
          include: {
            classroomSubject: {
              include: {
                subject: true
              }
            },
            examClassroom: {
              include: {
                exam: {
                  include: {
                    examType: true,
                    AcademicPeriod: true
                  }
                }
              }
            }
          }
        }
      }
    });

    // Add exam result activities
    recentExamResults.forEach(result => {
      activities.push({
        id: `result-${result.id}`,
        type: 'result',
        title: `Exam Result: ${result.examSubject.examClassroom.exam.name}`,
        description: `${result.examSubject.classroomSubject.subject.subjectName} - Score: ${result.score}%`,
        timestamp: result.submittedAt.toISOString(),
        status: 'completed',
        score: result.score
      });
    });

    // Get recent attendance records
    const recentAttendance = await prisma.attendance.findMany({
      where: {
        studentId: student.id,
        date: {
          gte: thirtyDaysAgo
        }
      },
      orderBy: {
        date: 'desc'
      },
      take: 10,
      include: {
        classroom: {
          include: {
            grade: true
          }
        }
      }
    });

    // Add attendance activities
    recentAttendance.forEach(attendance => {
      activities.push({
        id: `attendance-${attendance.id}`,
        type: 'attendance',
        title: `Attendance: ${attendance.classroom.grade.gradeName}`,
        description: `${attendance.status} on ${attendance.date.toLocaleDateString()}`,
        timestamp: attendance.date.toISOString(),
        status: attendance.status === 'PRESENT' ? 'completed' : 'pending'
      });
    });

    // Get upcoming exams
    const upcomingExams = await prisma.examClassroom.findMany({
      where: {
        classroom: {
          StudentClassroom: {
            some: {
              studentId: student.id
            }
          }
        },
        exam: {
          startDate: {
            gte: new Date()
          }
        }
      },
      orderBy: {
        exam: {
          startDate: 'asc'
        }
      },
      take: 5,
      include: {
        exam: {
          include: {
            examType: true,
            AcademicPeriod: true
          }
        }
      }
    });

    // Add upcoming exam activities
    upcomingExams.forEach(examClassroom => {
      activities.push({
        id: `exam-${examClassroom.exam.id}`,
        type: 'exam',
        title: `Upcoming Exam: ${examClassroom.exam.name}`,
        description: `${examClassroom.exam.examType.name} on ${examClassroom.exam.startDate.toLocaleDateString()}`,
        timestamp: examClassroom.exam.startDate.toISOString(),
        status: 'upcoming'
      });
    });

    // Sort by timestamp and take the most recent 10
    const sortedActivities = activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);

    return NextResponse.json(sortedActivities);

  } catch (error) {
    console.error("Error fetching student activities:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 