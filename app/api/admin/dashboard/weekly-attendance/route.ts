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

    // Get attendance for the last 5 weekdays
    const today = new Date();
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekAttendance = [];

    for (let i = 4; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const dayAttendance = await prisma.attendance.findMany({
        where: {
          date: {
            gte: startOfDay,
            lte: endOfDay
          }
        }
      });

      const total = dayAttendance.length;
      const present = dayAttendance.filter(att => att.status === 'PRESENT').length;
      const absent = total - present;

      weekAttendance.push({
        day: daysOfWeek[date.getDay()],
        present: total > 0 ? Math.round((present / total) * 100) : 0,
        absent: total > 0 ? Math.round((absent / total) * 100) : 0
      });
    }

    return NextResponse.json(weekAttendance);

  } catch (error) {
    console.error("Error fetching weekly attendance:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 