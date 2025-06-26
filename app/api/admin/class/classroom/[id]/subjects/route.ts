import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

// GET: Fetch all subjects with teachers assigned to a specific classroom
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);

    // Check authorization
    if (!session || !["admin", "teacher"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const classroomId = id;
    // Validate classroom exists
    const classroom = await prisma.classroom.findUnique({
      where: { id: classroomId },
    });

    if (!classroom) {
      return NextResponse.json(
        { error: "Classroom not found" },
        { status: 404 }
      );
    }

    // Get all subjects assigned to this classroom along with the teachers
    const classroomSubjects = await prisma.classroomSubject.findMany({
      where: { classroomId },
      include: {
        subject: true,
        teacher: true,
      },
    });

    // Format the response
    const formattedSubjects = classroomSubjects.map((cs) => ({
      subjectId: cs.subjectId,
      subjectName: cs.subject.subjectName,
      teacherId: cs.teacherId,
      teacherName: `${cs.teacher.firstName} ${cs.teacher.lastName}`,
    }));

    return NextResponse.json(formattedSubjects, { status: 200 });
  } catch (error) {
    console.error("Error fetching classroom subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch classroom subjects" },
      { status: 500 }
    );
  }
}
