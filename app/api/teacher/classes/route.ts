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

    // Get classes assigned to this teacher
    const teacherClasses = await prisma.classroom.findMany({
      where: {
        classroomSubjects: {
          some: {
            teacherId: teacherUser.teacher.id
          }
        }
      },
      include: {
        grade: true,
        classroomSubjects: {
          where: {
            teacherId: teacherUser.teacher.id
          },
          include: {
            subject: true
          }
        }
      }
    });

    // Transform the data to match the expected interface
    const transformedClasses = teacherClasses.map(cls => ({
      id: cls.id,
      name: cls.className,
      grade: cls.grade.gradeName,
      subjects: cls.classroomSubjects.map(cs => ({
        id: cs.subject.id,
        name: cs.subject.subjectName,
        code: cs.subject.subjectCode || ''
      }))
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