import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ academicPeriodId: string }> }
) {
  try {
    const { academicPeriodId } = await params;

    const exams = await prisma.exam.findMany({
      where: {
        academicPeriodId: academicPeriodId,
      },
      include: {
        examType: true,
        classrooms: {
          include: {
            classroom: true,
          }
        },
        AcademicPeriod: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    return NextResponse.json(exams, { status: 200 });
  } catch (error) {
    console.error("Error fetching exams by academic period:", error);
    return NextResponse.json(
      { error: "Failed to fetch exams by academic period" },
      { status: 500 }
    );
  }
}