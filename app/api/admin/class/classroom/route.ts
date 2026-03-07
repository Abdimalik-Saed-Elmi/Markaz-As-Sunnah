import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createClassroomSchema,
} from "@/app/validationSchema/classroomSchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { parseJsonBody, handlePrismaError, hasPayload, getEffectiveBranchId } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

// POST: Create a new classroom
export async function POST(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const validation = createClassroomSchema.safeParse(body);
    if (!validation.success) return NextResponse.json(validation.error.format(), { status: 400 });

    const { className, gradeId, academicPeriodId } = validation.data;
    const branchId = getEffectiveBranchId(request, session as SessionWithBranch) ?? undefined;
    const classroom = await prisma.classroom.create({
      data: {
        className,
        gradeId,
        academicPeriodId,
        ...(branchId && { branchId }),
      },
    });
    if (!hasPayload(classroom)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(classroom, { status: 201 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// GET: Fetch all classrooms
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const branchId = getEffectiveBranchId(request, session as SessionWithBranch);
    const searchParams = request.nextUrl.searchParams;
    const gradeId = searchParams.get("gradeId");
    const academicPeriodId = searchParams.get("academicPeriodId");

    const whereClause: { gradeId?: string; academicPeriodId?: string; branchId?: string } = {};
    if (gradeId) whereClause.gradeId = gradeId;
    if (academicPeriodId) whereClause.academicPeriodId = academicPeriodId;
    if (branchId) whereClause.branchId = branchId;

    const classrooms = await prisma.classroom.findMany({
      where: Object.keys(whereClause).length ? whereClause : undefined,
      include: {
        grade: true,
        AcademicPeriod: true, // Include the academic period data
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    // Fetch student counts separately for each classroom
    const classroomsWithStudentCount = await Promise.all(
      classrooms.map(async (classroom) => {
        const studentCount = await prisma.studentClassroom.count({
          where: { classroomId: classroom.id }
        });
        
        return {
          ...classroom,
          _count: {
            students: studentCount
          }
        };
      })
    );

    return NextResponse.json(classroomsWithStudentCount, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}