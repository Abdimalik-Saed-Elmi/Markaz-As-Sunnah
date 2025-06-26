import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
   request: NextRequest,
   { params }: { params: Promise<{ classroomId: string }> }
 ) {
   try {
 
 
     const {classroomId} = await params;

    const subjects = await prisma.classroomSubject.findMany({
      where: {
        classroomId: classroomId,
        status: "ACTIVE",
      },
      include: {
        subject: true,
      },
    });

    return NextResponse.json(subjects.map(cs => cs.subject));
  } catch (error) {
    console.error("[CLASSROOM_SUBJECTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 