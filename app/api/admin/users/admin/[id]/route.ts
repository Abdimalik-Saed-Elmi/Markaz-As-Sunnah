import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import bcrypt from "bcryptjs";
import {
  adminIdSchema,
  updatedAdminSchema,
} from "@/app/validationSchema/adminSchema";

// PATCH: Update an existing admin
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } =  await params;

    // Validate the ID
    const idValidation = adminIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    // Validate the request body
    const validation = updatedAdminSchema.safeParse({ ...body, id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if admin exists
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

    // Start a transaction to update both admin and user
    const result = await prisma.$transaction(async (tx) => {
      // Update the admin with all provided fields
      const updatedAdmin = await tx.admin.update({
        where: { id },
        data: {
          name: body.name || undefined,
          phone: body.phone || undefined,
          email: body.email || undefined,
        },
      });

      // If there's an associated user and email changed, update the user record
      if (existingAdmin.users[0] && body.email && body.email !== existingAdmin.email) {
        await tx.user.update({
          where: { id: existingAdmin.users[0].id },
          data: { email: body.email }
        });
      }

      // Update password if provided
      if (existingAdmin.users[0] && body.password) {
        const hashedPassword = await bcrypt.hash(body.password, 12);
        await tx.user.update({
          where: { id: existingAdmin.users[0].id },
          data: { password: hashedPassword }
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
