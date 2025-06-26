import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import AuthOptions from "../auth/[...nextauth]/AuthOptions";

export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const exams = await prisma.exam.findMany({
      include: {
        examType: true,
        classrooms: {
          include: {
            classroom: true,
          },
        },
      },
      orderBy: {
        startDate: "desc",
      },
    });

    return NextResponse.json(exams);
  } catch (error) {
    console.error("[EXAMS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 