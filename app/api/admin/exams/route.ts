import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const exams = await prisma.exam.findMany({
      include: { examType: true, AcademicPeriod: true },
      orderBy: { startDate: "desc" },
    });
    return NextResponse.json(exams);
  } catch (error) {
    console.error("[ADMIN_EXAMS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 