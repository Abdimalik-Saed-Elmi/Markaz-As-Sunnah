import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isStaffManagementSession } from "@/lib/auth";
import { adminSchema } from "@/app/validationSchema/adminSchema";
import bcrypt from "bcryptjs";
import { getBranchIdForInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";
import { SLUG_TO_INSTITUTION } from "@/lib/institutions";

export async function POST(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id || !isStaffManagementSession(session))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const validation = adminSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const { role = "admin", institutionSlug } = validation.data;

    // BRANCH_ADMIN must have an institution and valid branch
    let branchId: string | null = null;
    let institution: "AL_MEHRAH" | "MARKAZ_AS_SUNNAH" | "AL_IXSAAN" | null = null;
    if (role === "BRANCH_ADMIN" && institutionSlug) {
      branchId = await getBranchIdForInstitution(institutionSlug as InstitutionSlug);
      if (!branchId) {
        return NextResponse.json(
          { error: "No active branch found for the selected institution." },
          { status: 400 }
        );
      }
      institution = SLUG_TO_INSTITUTION[institutionSlug as InstitutionSlug];
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(body.password, 12);

    const result = await prisma.$transaction(async (tx) => {
      const admin = await tx.admin.create({
        data: {
          name: body.name,
          phone: body.phone,
          email: body.email,
        },
      });

      const user = await tx.user.create({
        data: {
          email: body.email,
          password: hashedPassword,
          role,
          admin: { connect: { id: admin.id } },
          ...(branchId && { branch: { connect: { id: branchId } } }),
          ...(institution && { institution }),
        },
      });

      return { admin, user };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error creating admin:", message);

    return NextResponse.json(
      { error: "Failed to create admin", details: message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id || !isStaffManagementSession(session))
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const admins = await prisma.admin.findMany({
      include: {
        users: {
          select: {
            id: true,
            email: true,
            role: true,
            branchId: true,
            institution: true,
            createdAt: true,
            updatedAt: true,
            branch: {
              select: { id: true, name: true, type: true },
            },
          },
        },
      },
    });

    return NextResponse.json(admins, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error fetching admins:", message);

    return NextResponse.json(
      { error: "Failed to fetch admins", details: message },
      { status: 500 }
    );
  }
}