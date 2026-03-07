import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createParentSchema } from "@/app/validationSchema/parentSchema";
import { parseJsonBody, handlePrismaError, hasPayload, getEffectiveBranchId } from "@/lib/apiHelpers";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import type { SessionWithBranch } from "@/lib/branchContext";

// POST: Create a new parent (scoped to active branch when set)
export async function POST(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const validation = createParentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.format() },
        { status: 400 }
      );
    }

    const d = validation.data;
    const branchId = getEffectiveBranchId(request, session as SessionWithBranch) ?? undefined;
    const parent = await prisma.parent.create({
      data: {
        firstName: d.firstName,
        lastName: d.lastName,
        email: (d.email && d.email.trim()) ? d.email : null,
        phone: d.phone,
        occupation: d.occupation ?? null,
        ...(branchId && { branchId }),
      },
    });

    if (!hasPayload(parent)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(parent, { status: 201 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// GET: Fetch all parents (scoped by branch when admin has selected an institution)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const branchId = getEffectiveBranchId(request, session as SessionWithBranch);
    const where = branchId ? { branchId } : {};

    const parents = await prisma.parent.findMany({
      where,
      include: { students: true },
    });
    return NextResponse.json(parents, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}
