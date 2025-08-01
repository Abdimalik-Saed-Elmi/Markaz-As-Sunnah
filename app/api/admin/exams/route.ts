import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {

  
    const exams = await prisma.exam.findMany({
      include: {
        examType: true,
        AcademicPeriod: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    return NextResponse.json(exams);
  } catch (error) {
    console.error("[ADMIN_EXAMS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 