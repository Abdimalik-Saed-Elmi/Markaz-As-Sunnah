import { NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { handlePrismaError } from "@/lib/apiHelpers";

// GET: Fetch all inactive classrooms
export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const classrooms = await prisma.classroom.findMany({
      where: { status: "INACTIVE" },
      include: {
        grade: true,
        AcademicPeriod: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const classroomsWithStudentCount = await Promise.all(
      classrooms.map(async (classroom) => {
        const studentCount = await prisma.studentClassroom.count({
          where: { classroomId: classroom.id },
        });
        return {
          ...classroom,
          _count: { students: studentCount },
        };
      })
    );

    return NextResponse.json(classroomsWithStudentCount, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}
