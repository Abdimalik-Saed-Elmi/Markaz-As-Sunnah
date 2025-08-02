import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const academicPeriods = await prisma.academicPeriod.findMany({
      orderBy: {
        academicYear: 'desc'
      }
    });

    return NextResponse.json(academicPeriods);

  } catch (error) {
    console.error("Error fetching academic periods:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 