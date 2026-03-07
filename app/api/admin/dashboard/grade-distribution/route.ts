import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { getEffectiveBranchId, requireBranchIdForRole } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const forbidden = requireBranchIdForRole(session);
    if (forbidden) return forbidden;

    const scopeAll = request.nextUrl.searchParams.get("scope") === "all";
    const branchId = scopeAll ? null : getEffectiveBranchId(request, session as SessionWithBranch);

    const activePeriod = await prisma.academicPeriod.findFirst({
      where: { status: "ACTIVE" },
    });
    if (!activePeriod)
      return NextResponse.json([], { status: 200 });

    const gradeDistribution = await prisma.grade.findMany({
      where: { ...(branchId && { branchId }) },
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