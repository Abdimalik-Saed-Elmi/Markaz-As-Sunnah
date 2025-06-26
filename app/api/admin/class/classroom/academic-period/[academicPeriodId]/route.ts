import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";

// GET: Fetch classrooms by academic period
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ academicPeriodId: string }> }
) {
  try {
    const { academicPeriodId } = await params;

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
    console.error("Error fetching classrooms by academic period:", error);
    return NextResponse.json(
      { error: "Failed to fetch classrooms by academic period" },
      { status: 500 }
    );
  }
}