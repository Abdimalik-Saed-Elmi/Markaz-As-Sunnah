import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createSubjectSchema,
} from "@/app/validationSchema/subjectSchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { parseJsonBody, handlePrismaError, hasPayload, getEffectiveBranchId } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

// POST: Create a new subject
export async function POST(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const validation = createSubjectSchema.safeParse(body);
    if (!validation.success) return NextResponse.json(validation.error.format(), { status: 400 });

    const { subjectName, subjectCode, curriculum } = validation.data;
    const branchId = getEffectiveBranchId(request, session as SessionWithBranch) ?? undefined;
    const subject = await prisma.subject.create({
      data: {
        subjectName,
        subjectCode: subjectCode ?? undefined,
        curriculum: curriculum ?? undefined,
        ...(branchId && { branchId }),
      },
    });
    if (!hasPayload(subject)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(subject, { status: 201 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// GET: Fetch all subjects (scoped by branch when admin has selected an institution)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const branchId = getEffectiveBranchId(request, session as SessionWithBranch);
    const where = branchId ? { branchId } : {};
    const subjects = await prisma.subject.findMany({ where });
    return NextResponse.json(subjects, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// PUT: Update a subject
