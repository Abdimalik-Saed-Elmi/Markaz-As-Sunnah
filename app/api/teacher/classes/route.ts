import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the teacher user
    const teacherUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { teacher: true }
    });

    if (!teacherUser?.teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Get classroom-subjects assigned to this teacher (one row per class-subject)
    const teacherClassroomSubjects = await prisma.classroomSubject.findMany({
      where: {
        teacherId: teacherUser.teacher.id
      },
      include: {
        classroom: {
          include: {
            grade: true,
            _count: { select: { StudentClassroom: true } }
          }
        },
        subject: true
      }
    });

    // Transform to the shape expected by TeacherClasses (one entry per class-subject)
    const transformedClasses = teacherClassroomSubjects.map(cs => ({
      id: cs.id,
      classroomId: cs.classroomId,
      subjectId: cs.subjectId,
      teacherId: cs.teacherId,
      status: cs.status ?? 'ACTIVE',
      classroom: {
        id: cs.classroom.id,
        name: cs.classroom.className,
        grade: {
          id: cs.classroom.grade.id,
          name: cs.classroom.grade.gradeName
        },
        totalStudents: cs.classroom._count.StudentClassroom
      },
      subject: {
        id: cs.subject.id,
        name: cs.subject.subjectName,
        code: cs.subject.subjectCode ?? ''
      }
    }));

    return NextResponse.json(transformedClasses, { status: 200 });
  } catch (error) {
    console.error("Error fetching teacher classes:", error);
    return NextResponse.json(
      { error: "Failed to fetch teacher classes" },
      { status: 500 }
    );
  }
} 