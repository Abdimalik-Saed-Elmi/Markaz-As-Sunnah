import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import prisma from "@/lib/prisma";

export async function GET(
 request: NextRequest,
  { params }: { params: Promise<{ examId: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);

    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const {examId} = await params;

    const examClassrooms = await prisma.examClassroom.findMany({
      where: {
        examId: examId,
      },
      include: {
        classroom: {
          include: {
            grade: true,
          },
        },
      },
    });

    return NextResponse.json(examClassrooms.map(ec => ec.classroom));
  } catch (error) {
    console.error("[EXAM_CLASSROOMS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 