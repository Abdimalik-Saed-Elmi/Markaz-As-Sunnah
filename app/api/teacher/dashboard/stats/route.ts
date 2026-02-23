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
      return NextResponse.json({
        totalClasses: 0,
        totalStudents: 0,
        upcomingExams: 0,
        pendingAssignments: 0,
        todayAttendance: 0,
        averageAttendance: 0,
      }, { status: 200 });
    }

    // Get active academic period
    const activePeriod = await prisma.academicPeriod.findFirst({
      where: { status: "ACTIVE" }
    });

    if (!activePeriod) {
      return NextResponse.json({
        totalClasses: 0,
        totalStudents: 0,
        upcomingExams: 0,
        pendingAssignments: 0,
        todayAttendance: 0,
        averageAttendance: 0,
      }, { status: 200 });
    }

    // Get teacher's classes
    const teacherClasses = await prisma.classroomSubject.findMany({
      where: {
        teacherId: teacher.id,
        classroom: {
          academicPeriodId: activePeriod.id
        }
      },
      include: {
        classroom: {
          include: {
            StudentClassroom: {
              include: {
                student: true
              }
            }
          }
        }
      }
    });

    // Calculate statistics
    const totalClasses = teacherClasses.length;
    const totalStudents = teacherClasses.reduce((acc, classSubject) => {
      return acc + classSubject.classroom.StudentClassroom.length;
    }, 0);

    // Get upcoming exams (next 7 days)
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const upcomingExams = await prisma.exam.count({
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
        startDate: {
          gte: new Date(),
          lte: sevenDaysFromNow
        },
        status: {
          in: ['DRAFT', 'SCHEDULED']
        }
      }
    });

    // Get pending assignments (submitted but not graded)
    const pendingAssignments = 0; // TODO: Implement when exam submission system is ready

    // Get today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendance = await prisma.attendance.findMany({
      where: {
        date: {
          gte: today,
          lt: tomorrow
        },
        classroom: {
          classroomSubjects: {
            some: {
              teacherId: teacher.id
            }
          }
        }
      }
    });

    const totalAttendanceRecords = todayAttendance.length;
    const presentRecords = todayAttendance.filter(att => att.status === 'PRESENT').length;
    const todayAttendancePercentage = totalAttendanceRecords > 0 
      ? Math.round((presentRecords / totalAttendanceRecords) * 100) 
      : 0;

    // Get average attendance for the current month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyAttendance = await prisma.attendance.findMany({
      where: {
        date: {
          gte: startOfMonth
        },
        classroom: {
          classroomSubjects: {
            some: {
              teacherId: teacher.id
            }
          }
        }
      }
    });

    const totalMonthlyRecords = monthlyAttendance.length;
    const presentMonthlyRecords = monthlyAttendance.filter(att => att.status === 'PRESENT').length;
    const averageAttendance = totalMonthlyRecords > 0 
      ? Math.round((presentMonthlyRecords / totalMonthlyRecords) * 100) 
      : 0;

    return NextResponse.json({
      totalClasses,
      totalStudents,
      upcomingExams,
      pendingAssignments,
      todayAttendance: todayAttendancePercentage,
      averageAttendance
    });

  } catch (error) {
    console.error("Error fetching teacher dashboard stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 