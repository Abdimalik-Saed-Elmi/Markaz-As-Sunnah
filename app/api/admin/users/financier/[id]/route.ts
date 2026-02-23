import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import bcrypt from "bcryptjs";
import {
  financierIdSchema,
  updatedFinancierSchema,
} from "@/app/validationSchema/financierSchema";

// PATCH: Update an existing finance manager
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the ID
    const idValidation = financierIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    // Validate the request body
    const validation = updatedFinancierSchema.safeParse({...body, id});
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if finance manager exists
    const existingFinancier = await prisma.financier.findUnique({
      where: { id },
      include: { users: true }
    });

    if (!existingFinancier) {
      return NextResponse.json(
        { error: "Finance Manager not found" },
        { status: 404 }
      );
    }

    // Check for email conflict if email is being changed
    if (body.email && body.email !== existingFinancier.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: body.email }
      });
      
      if (emailExists && emailExists.id !== existingFinancier.users[0]?.id) {
        return NextResponse.json(
          { error: "Email already in use" },
          { status: 400 }
        );
      }
    }

    // Start a transaction to update both financier and user
    const result = await prisma.$transaction(async (tx) => {
      // Update the financier with all provided fields
      const updatedFinancier = await tx.financier.update({
        where: { id },
        data: {
          name: body.name || undefined,
          phone: body.phone || undefined,
          email: body.email || undefined,
        },
      });

      // If there's an associated user and email changed, update the user record
      if (existingFinancier.users[0] && body.email && body.email !== existingFinancier.email) {
        await tx.user.update({
          where: { id: existingFinancier.users[0].id },
          data: { email: body.email }
        });
      }

      // Update password if provided
      if (existingFinancier.users[0] && body.password) {
        const hashedPassword = await bcrypt.hash(body.password, 12);
        await tx.user.update({
          where: { id: existingFinancier.users[0].id },
          data: { password: hashedPassword }
        });
      }

      return updatedFinancier;
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error updating finance manager:", error);
    return NextResponse.json(
      { error: "Failed to update finance manager" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const validation = financierIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if financier exists and include associated user
    const existingFinancier = await prisma.financier.findUnique({
      where: { id },
      include: { users: true }
    });

    if (!existingFinancier) {
      return NextResponse.json(
        { error: "Finance Manager not found" },
        { status: 404 }
      );
    }

    // If user exists, delete both financier and user in a transaction
    if (existingFinancier.users[0]) {
      await prisma.$transaction([
        prisma.user.delete({ where: { id: existingFinancier.users[0].id } }),
        prisma.financier.delete({ where: { id } })
      ]);
    } else {
      // If no associated user, just delete the financier
      await prisma.financier.delete({
        where: { id },
      });
    }

    return NextResponse.json(
      { message: "Finance Manager deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting finance manager:", error);
    return NextResponse.json(
      { error: "Failed to delete finance manager" },
      { status: 500 }
    );
  }
}
