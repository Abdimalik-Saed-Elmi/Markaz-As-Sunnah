import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { admin: true }
    });

    if (!user || user.role !== 'admin' || !user.admin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    // Get recent students (last 10 admitted)
    const recentStudents = await prisma.student.findMany({
      where: {
        status: "Active"
      },
      include: {
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true
              }
            }
          },
          orderBy: {
            enrolledAt: 'desc'
          },
          take: 1
        }
      },
      orderBy: {
        admissionDate: 'desc'
      },
      take: 10
    });

    const formattedStudents = recentStudents.map(student => {
      const currentClassroom = student.studentClassroom[0];
      return {
        id: student.id,
        name: `${student.firstName} ${student.lastName}`,
        grade: currentClassroom?.classroom?.grade?.gradeName || 'Not Assigned',
        classroom: currentClassroom?.classroom?.className || 'Not Assigned',
        dateJoined: student.admissionDate
      };
    });

    return NextResponse.json(formattedStudents);

  } catch (error) {
    console.error("Error fetching recent students:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 