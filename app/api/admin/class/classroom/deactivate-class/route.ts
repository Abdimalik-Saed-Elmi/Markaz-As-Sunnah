import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";



// GET: Fetch all classrooms
export async function GET(request: NextRequest) {
  try {
    const classrooms = await prisma.classroom.findMany({
      where: {
        status: "ACTIVE",
      },
      include:{
        grade: true,
      }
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
