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

    // Get recent activities (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get recent exam activities
    const recentExams = await prisma.exam.findMany({
      where: {
        classrooms: {
          some: {
            classroom: {
              classroomSubjects: {
                some: {
                  teacherId: teacher.id
                }
              }
            }
          }
        },
        createdAt: {
          gte: thirtyDaysAgo
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10,
      include: {
        examType: true,
        AcademicPeriod: true
      }
    });

    // Get recent exam results (grading activities)
    const recentExamResults = await prisma.examResult.findMany({
      where: {
        examSubject: {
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
        updatedAt: {
          gte: thirtyDaysAgo
        }
      },
      orderBy: {
        updatedAt: 'desc'
      },
      take: 10,
      include: {
        examSubject: {
          include: {
            examClassroom: {
              include: {
                exam: {
                  include: {
                    examType: true
                  }
                }
              }
            }
          }
        },
        student: true
      }
    });

    // Get recent attendance activities
    const recentAttendance = await prisma.attendance.findMany({
      where: {
        classroom: {
          classroomSubjects: {
            some: {
              teacherId: teacher.id
            }
          }
        },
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
        },
        student: true
      }
    });

    // Combine and format activities
      const activities: any[] = [];

    // Add exam activities
    recentExams.forEach(exam => {
      activities.push({
        id: `exam-${exam.id}`,
        type: 'exam',
        title: `Created exam: ${exam.name}`,
        description: `${exam.examType.name} for ${exam.AcademicPeriod.academicYear} ${exam.AcademicPeriod.term}`,
        timestamp: exam.createdAt.toISOString(),
        status: exam.status.toLowerCase()
      });
    });

    // Add grading activities
    recentExamResults.forEach(result => {
      if (result.score !== null) {
        activities.push({
          id: `grade-${result.id}`,
          type: 'grade',
          title: `Graded: ${result.examSubject.examClassroom.exam.name}`,
          description: `${result.student.firstName} ${result.student.lastName} - Score: ${result.score}%`,
          timestamp: result.updatedAt.toISOString(),
          status: 'completed'
        });
      }
    });

    // Add attendance activities
    const attendanceByDate = new Map();
    recentAttendance.forEach(att => {
      const dateKey = att.date.toISOString().split('T')[0];
      if (!attendanceByDate.has(dateKey)) {
        attendanceByDate.set(dateKey, {
          date: att.date,
          classroom: att.classroom,
          present: 0,
          absent: 0,
          total: 0
        });
      }
      const record = attendanceByDate.get(dateKey);
      record.total++;
      if (att.status === 'PRESENT') {
        record.present++;
      } else {
        record.absent++;
      }
    });

    attendanceByDate.forEach((record, dateKey) => {
      activities.push({
        id: `attendance-${dateKey}`,
        type: 'attendance',
        title: `Attendance: ${record.classroom.grade.name}`,
        description: `${record.present}/${record.total} students present`,
        timestamp: record.date.toISOString(),
        status: 'completed'
      });
    });

    // Sort by timestamp and take the most recent 10
    const sortedActivities = activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);

    return NextResponse.json(sortedActivities);

  } catch (error) {
    console.error("Error fetching teacher activities:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 