import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";



// GET: Fetch all academic periods
export async function GET(request: NextRequest) {
  try {
    const academicPeriods = await prisma.academicPeriod.findMany({
      where: {
        status: {
          not: "COMPLETED",
        }
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(academicPeriods, { status: 200 });
  } catch (error) {
    console.error("Error fetching academic periods:", error);
    return NextResponse.json(
      { error: "Failed to fetch academic periods" },
      { status: 500 }
    );
  }
}