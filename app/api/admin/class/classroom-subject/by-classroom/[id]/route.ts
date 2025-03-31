import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
  
    const {id} = await params;
    // Extract classroomId from the pathname
    const classroomId = id;

    if (!classroomId || classroomId === "by-classroom") {
      return NextResponse.json(
        { error: "Classroom ID is required" },
        { status: 400 }
      );
    }

    // Fetch classroom subjects by classroom ID
    const classroomSubjects = await prisma.classroomSubject.findMany({
      where: { 
        classroomId 
      },
      include: {
        subject: true
      }
    });

    return NextResponse.json(classroomSubjects, { status: 200 });
  } catch (error) {
    console.error("Error fetching classroom subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch classroom subjects" },
      { status: 500 }
    );
  }
}
