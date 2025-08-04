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

    // Get active academic period
    const activePeriod = await prisma.academicPeriod.findFirst({
      where: { status: "ACTIVE" }
    });

    if (!activePeriod) {
      return NextResponse.json({ error: "No active academic period" }, { status: 400 });
    }

    // Get grade distribution
    const gradeDistribution = await prisma.grade.findMany({
      include: {
        classrooms: {
          where: {
            status: "ACTIVE",
            academicPeriodId: activePeriod.id
          },
          include: {
            StudentClassroom: {
              where: {
                student: {
                  status: "Active"
                }
              }
            }
          }
        }
      }
    });

    const formattedDistribution = gradeDistribution.map(grade => {
      const totalStudents = grade.classrooms.reduce((acc, classroom) => {
        return acc + classroom.StudentClassroom.length;
      }, 0);

      return {
        grade: grade.gradeName,
        students: totalStudents
      };
    }).filter(item => item.students > 0); // Only show grades with students

    return NextResponse.json(formattedDistribution);

  } catch (error) {
    console.error("Error fetching grade distribution:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 