import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import bcrypt from "bcryptjs";
import {
  adminIdSchema,
  updatedAdminSchema,
} from "@/app/validationSchema/adminSchema";
import { getBranchIdForInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";
import { SLUG_TO_INSTITUTION } from "@/lib/institutions";

// PATCH: Update an existing admin
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    const idValidation = adminIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    const validation = updatedAdminSchema.safeParse({ ...body, id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const existingAdmin = await prisma.admin.findUnique({
      where: { id },
      include: { users: true },
    });

    if (!existingAdmin) {
      return NextResponse.json(
        { error: "Admin not found" },
        { status: 404 }
      );
    }

    const { role, institutionSlug } = validation.data;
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
    } else if (role !== "BRANCH_ADMIN") {
      branchId = null;
      institution = null;
    }
    // If role is BRANCH_ADMIN but no institutionSlug in payload, keep existing user assignment

    const result = await prisma.$transaction(async (tx) => {
      const updatedAdmin = await tx.admin.update({
        where: { id },
        data: {
          name: body.name ?? undefined,
          phone: body.phone ?? undefined,
          email: body.email ?? undefined,
        },
      });

      const user = existingAdmin.users[0];
      if (user) {
        const update: Parameters<typeof tx.user.update>[0]["data"] = {};
        if (body.email && body.email !== existingAdmin.email) update.email = body.email;
        if (body.password) update.password = await bcrypt.hash(body.password, 12);
        if (role !== undefined) update.role = role;
        if (role === "BRANCH_ADMIN" && institutionSlug != null) {
          update.branch = branchId ? { connect: { id: branchId } } : { disconnect: true };
          update.institution = institution;
        } else if (role !== undefined && role !== "BRANCH_ADMIN") {
          update.branch = { disconnect: true };
          update.institution = null;
        }
        await tx.user.update({
          where: { id: user.id },
          data: update,
        });
      }

      return updatedAdmin;
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error updating admin:", error);
    return NextResponse.json(
      { error: "Failed to update admin" },
      { status: 500 }
    );
  }
}

// DELETE: Delete an admin
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const validation = adminIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if admin exists and include associated user
    const existingAdmin = await prisma.admin.findUnique({
      where: { id },
      include: { users: true }
    });

    if (!existingAdmin) {
      return NextResponse.json(
        { error: "Admin not found" },
        { status: 404 }
      );
    }

    // Delete both admin and user in a transaction if user exists
    if (existingAdmin.users[0]) {
      await prisma.$transaction([
        prisma.user.delete({ where: { id: existingAdmin.users[0].id } }),
        prisma.admin.delete({ where: { id } })
      ]);
    } else {
      // Just delete admin if no associated user
      await prisma.admin.delete({ where: { id } });
    }

    return NextResponse.json(
      { message: "Admin deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting admin:", error);
    return NextResponse.json(
      { error: "Failed to delete admin" },
      { status: 500 }
    );
  }
}
