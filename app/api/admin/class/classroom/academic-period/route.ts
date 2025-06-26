import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";

// GET: Fetch all classrooms
export async function GET(request: NextRequest) {
  try {
    // Always find the active academic period
    const activeAcademicPeriod = await prisma.academicPeriod.findFirst({
      where: {
        status: "ACTIVE",
      },
    });

    if (!activeAcademicPeriod) {
      return NextResponse.json(
        { error: "No active academic period found" },
        { status: 400 }
      );
    }
    const academicPeriodId = activeAcademicPeriod.id;
    // Get all classrooms for this academic period
    const classrooms = await prisma.classroom.findMany({
      where: {
        academicPeriodId: academicPeriodId,
      },
      include: {
        grade: true,
        AcademicPeriod: true,
      },
    });

    return NextResponse.json(classrooms, { status: 200 });
  } catch (error) {
    console.error("Error fetching classrooms:", error);
    return NextResponse.json(
      { error: "Failed to fetch classrooms" },
      { status: 500 }
    );
  }
}
