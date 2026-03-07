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

    const recentStudents = await prisma.student.findMany({
      where: { status: "Active", ...(branchId && { branchId }) },
      include: {
        studentClassroom: {
          include: {
            classroom: { include: { grade: true } },
          },
          orderBy: { enrolledAt: "desc" },
          take: 1,
        },
      },
      orderBy: { admissionDate: "desc" },
      take: 10,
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