import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { getEffectiveBranchId, requireBranchIdForRole } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const forbidden = requireBranchIdForRole(session);
    if (forbidden) return forbidden;

    const scopeAll = request.nextUrl.searchParams.get("scope") === "all";
    const branchIdParam = request.nextUrl.searchParams.get("branchId");
    const branchId = scopeAll
      ? null
      : branchIdParam
        ? branchIdParam
        : getEffectiveBranchId(request, session as SessionWithBranch);

    const activePeriod = await prisma.academicPeriod.findFirst({
      where: { status: "ACTIVE" }
    });
    if (!activePeriod) {
      return NextResponse.json({ totalStudents: 0, totalTeachers: 0, totalClasses: 0, totalSubjects: 0, attendanceToday: 0, overdueBooks: 0, upcomingExams: 0 });
    }

    const classroomWhere = { status: "ACTIVE" as const, academicPeriodId: activePeriod.id, ...(branchId && { branchId }) };

    const enrollments = await prisma.studentClassroom.findMany({
      where: { classroom: classroomWhere },
      select: { studentId: true }
    });
    const totalStudents = new Set(enrollments.map((e) => e.studentId)).size;

    const teacherIdsInBranch = await prisma.classroomSubject.findMany({
      where: { classroom: classroomWhere },
      select: { teacherId: true }
    });
    const uniqueTeacherIds = [...new Set(teacherIdsInBranch.map((c) => c.teacherId))];
    const totalTeachers = uniqueTeacherIds.length;

    const totalClasses = await prisma.classroom.count({
      where: classroomWhere
    });

    const totalSubjects = await prisma.subject.count({
      where: { ...(branchId && { branchId }) }
    });

    // Get today's attendance percentage
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendance = await prisma.attendance.findMany({
      where: {
        date: { gte: today, lt: tomorrow },
        classroom: classroomWhere
      }
    });

    const totalTodayAttendance = todayAttendance.length;
    const presentToday = todayAttendance.filter(att => att.status === 'PRESENT').length;
    const attendanceToday = totalTodayAttendance > 0 
      ? Math.round((presentToday / totalTodayAttendance) * 100) 
      : 0;

    // Get overdue books (branch-scoped via library)
    const overdueBooks = await prisma.borrowedBook.count({
      where: {
        dueDate: { lt: new Date() },
        returnedAt: null,
        ...(branchId && { book: { branchId } })
      }
    });

    // Get upcoming exams (next 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const upcomingExams = await prisma.exam.count({
      where: {
        startDate: { gte: new Date(), lte: thirtyDaysFromNow },
        status: { in: ["SCHEDULED", "DRAFT"] },
        ...(branchId && { branchId })
      }
    });

    return NextResponse.json({
      totalStudents,
      totalTeachers,
      totalClasses,
      totalSubjects,
      attendanceToday,
      overdueBooks,
      upcomingExams,
    });

  } catch (error) {
    console.error("Error fetching admin dashboard stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 