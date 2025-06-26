import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ examId: string }> }
  ) {
  try {
   

    const { examId } = await params;

    const examClassrooms = await prisma.examClassroom.findMany({
      where: {
        examId: examId,
      },
      include: {
        classroom: {
          include: {
            grade: true,
            classroomSubjects: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(examClassrooms.map(ec => ec.classroom));
  } catch (error) {
    console.error("[ADMIN_EXAM_CLASSROOMS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 