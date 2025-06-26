import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ classroomId: string }> }
) {
  try {


    const { classroomId } = await params;

    const students = await prisma.studentClassroom.findMany({
      where: {
        classroomId: classroomId,
      },
      include: {
        student: true,
      },
    });

    return NextResponse.json(students.map(sc => sc.student));
  } catch (error) {
    console.error("[ADMIN_CLASSROOM_STUDENTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 