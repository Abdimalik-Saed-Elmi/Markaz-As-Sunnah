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

    // Verify user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { admin: true }
    });

    if (!user || user.role !== 'admin' || !user.admin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    // Get active academic period
    const activePeriod = await prisma.academicPeriod.findFirst({
      where: { status: "ACTIVE" }
    });

    if (!activePeriod) {
      return NextResponse.json({ error: "No active academic period" }, { status: 400 });
    }

    // Get total students
    const totalStudents = await prisma.student.count({
      where: {
        status: "Active"
      }
    });

    // Get total teachers
    const totalTeachers = await prisma.teacher.count();

    // Get total classes
    const totalClasses = await prisma.classroom.count({
      where: {
        status: "ACTIVE",
        academicPeriodId: activePeriod.id
      }
    });

    // Get total subjects
    const totalSubjects = await prisma.subject.count();

    // Get today's attendance percentage
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendance = await prisma.attendance.findMany({
      where: {
        date: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    const totalTodayAttendance = todayAttendance.length;
    const presentToday = todayAttendance.filter(att => att.status === 'PRESENT').length;
    const attendanceToday = totalTodayAttendance > 0 
      ? Math.round((presentToday / totalTodayAttendance) * 100) 
      : 0;

    // Get overdue books
    const overdueBooks = await prisma.borrowedBook.count({
      where: {
        dueDate: {
          lt: new Date()
        },
        returnedAt: null
      }
    });

    // Get upcoming exams (next 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const upcomingExams = await prisma.exam.count({
      where: {
        startDate: {
          gte: new Date(),
          lte: thirtyDaysFromNow
        },
        status: {
          in: ['SCHEDULED', 'DRAFT']
        }
      }
    });

    // Get unpaid fees total
    const unpaidFees = await prisma.fee.aggregate({
      where: {
        status: "UNPAID"
      },
      _sum: {
        amount: true
      }
    });

    const unpaidFeesAmount = unpaidFees._sum.amount || 0;

    return NextResponse.json({
      totalStudents,
      totalTeachers,
      totalClasses,
      totalSubjects,
      attendanceToday,
      overdueBooks,
      upcomingExams,
      unpaidFees: unpaidFeesAmount
    });

  } catch (error) {
    console.error("Error fetching admin dashboard stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 