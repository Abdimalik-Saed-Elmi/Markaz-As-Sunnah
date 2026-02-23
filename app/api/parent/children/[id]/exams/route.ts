import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import prisma from "@/prisma/client";

async function getStudentIdForParent(childId: string, userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { parentId: true },
  });
  if (!user?.parentId) return null;
  const student = await prisma.student.findFirst({
    where: { id: childId, parentId: user.parentId },
    select: { id: true },
  });
  return student?.id ?? null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((session.user as { role?: string }).role !== "parent") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id: childId } = await params;
    const studentId = await getStudentIdForParent(childId, session.user.id);
    if (!studentId) {
      return NextResponse.json({ error: "Student not found or access denied" }, { status: 404 });
    }

    const examClassrooms = await prisma.examClassroom.findMany({
      where: {
        classroom: {
          StudentClassroom: {
            some: { studentId },
          },
        },
      },
      include: {
        exam: {
          include: {
            examType: true,
            AcademicPeriod: true,
          },
        },
        subjects: {
          include: {
            classroomSubject: {
              include: { subject: true },
            },
          },
        },
      },
      orderBy: { exam: { startDate: "desc" } },
    });

    const exams = await Promise.all(
      examClassrooms.map(async (ec) => {
        const now = new Date();
        const examDate = new Date(ec.exam.startDate);
        let status: "upcoming" | "ongoing" | "completed" =
          examDate > now ? "upcoming" : examDate >= new Date(now.getTime() - 24 * 60 * 60 * 1000) ? "ongoing" : "completed";
        const completedSubjects = await prisma.examResult.count({
          where: {
            studentId,
            examSubject: { examClassroomId: ec.id },
          },
        });
        return {
          id: ec.exam.id,
          name: ec.exam.name,
          description: ec.exam.description,
          examDate: ec.exam.startDate,
          status,
          examType: ec.exam.examType,
          AcademicPeriod: ec.exam.AcademicPeriod,
          subjects: ec.subjects.map((es) => ({
            id: es.classroomSubject.subject.id,
            name: es.classroomSubject.subject.subjectName,
            examSubject: { id: es.id, passingScore: es.passingScore },
          })),
          totalSubjects: ec.subjects.length,
          completedSubjects,
        };
      })
    );

    return NextResponse.json(exams);
  } catch (err) {
    console.error("Parent child exams error:", err);
    return NextResponse.json({ error: "Failed to load exams" }, { status: 500 });
  }
}
