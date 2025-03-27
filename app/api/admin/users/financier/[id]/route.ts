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
      include: { user: true }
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
      
      if (emailExists && emailExists.id !== existingFinancier.user?.id) {
        return NextResponse.json(
          { error: "Email already in use" },
          { status: 400 }
        );
      }
    }

    // Prepare update data
    const result = await prisma.$transaction(async (tx) => {
      // Update financier
      const financierData: any = {};
      if (body.name) financierData.name = body.name;
      if (body.phone) financierData.phone = body.phone;
      if (body.email) financierData.email = body.email;

      const updatedFinancier = await tx.financier.update({
        where: { id },
        data: financierData,
      });

      // Update user if email or password changes
      if (body.email || body.password) {
        const userData: any = {};
        if (body.email) userData.email = body.email;
        if (body.password) userData.password = await bcrypt.hash(body.password, 12);

        await tx.user.update({
          where: { financierId: id },
          data: userData,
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

    // Check if finance manager exists
    const existingFinancier = await prisma.financier.findUnique({
      where: { id },
    });

    if (!existingFinancier) {
      return NextResponse.json(
        { error: "Finance Manager not found" },
        { status: 404 }
      );
    }

    // Delete the finance manager
    await prisma.financier.delete({
      where: { id },
    });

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
