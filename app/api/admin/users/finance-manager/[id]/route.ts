import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  financeManagerIdSchema,
  updatedFinanceManagerSchema,
} from "@/app/validationSchema/financeManagerSchema";

// PATCH: Update an existing finance manager
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the ID
    const idValidation = financeManagerIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    // Validate the request body
    const validation = updatedFinanceManagerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if finance manager exists
    const existingFinanceManager = await prisma.financeManager.findUnique({
      where: { id },
    });

    if (!existingFinanceManager) {
      return NextResponse.json(
        { error: "Finance Manager not found" },
        { status: 404 }
      );
    }

    // Update the finance manager
    const updatedFinanceManager = await prisma.financeManager.update({
      where: { id },
      data: {
        name: body.name,
        phone: body.phone,
        email: body.email,
      },
    });

    return NextResponse.json(updatedFinanceManager, { status: 200 });
  } catch (error) {
    console.error("Error updating finance manager:", error);
    return NextResponse.json(
      { error: "Failed to update finance manager" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a finance manager
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const validation = financeManagerIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if finance manager exists
    const existingFinanceManager = await prisma.financeManager.findUnique({
      where: { id },
    });

    if (!existingFinanceManager) {
      return NextResponse.json(
        { error: "Finance Manager not found" },
        { status: 404 }
      );
    }

    // Delete the finance manager
    await prisma.financeManager.delete({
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
