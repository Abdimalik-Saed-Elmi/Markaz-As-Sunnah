import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/prisma/client";
import { updateFeeSchema } from "@/app/validationSchema/financialSchema";
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

// GET: Fetch a specific fee (disabled - donations only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { id } = await params;

    const fee = await prisma.fee.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentId: true,
          },
        },
        category: true,
        academicPeriod: true,
        // frequency: true,
      },
    });

    if (!fee) {
      return NextResponse.json(
        { error: "Fee not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(fee);
  } catch (error) {
    console.error("Error fetching fee:", error);
    return NextResponse.json(
      { error: "Failed to fetch fee" },
      { status: 500 }
    );
  }
}

// PUT: Update a fee (disabled - donations only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { id } = await params;
    const body = await request.json();
    
    const validation = updateFeeSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", issues: validation.error?.issues ?? [] },
        { status: 400 }
      );
    }
    const data = validation.success ? validation.data : undefined;
    if (!data) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

    const existingFee = await prisma.fee.findUnique({
      where: { id },
    });
    if (!existingFee) {
      return NextResponse.json(
        { error: "Fee not found" },
        { status: 404 }
      );
    }

    const {
      categoryId,
      academicPeriodId,
      amount,
      dueDate,
      term,
      frequencyId,
      installments,
      description,
    } = data as z.infer<typeof updateFeeSchema>;
    
    // Verify category exists if it's being updated
    if (categoryId) {
      const category = await prisma.feeCategory.findUnique({
        where: { id: categoryId },
      });
      
      if (!category) {
        return NextResponse.json(
          { error: "Fee category not found" },
          { status: 404 }
        );
      }
    }
    
    // Verify academic period exists if it's being updated
    if (academicPeriodId) {
      const academicPeriod = await prisma.academicPeriod.findUnique({
        where: { id: academicPeriodId },
      });
      
      if (!academicPeriod) {
        return NextResponse.json(
          { error: "Academic period not found" },
          { status: 404 }
        );
      }
    }
    
    // Prepare the update data
    const updateData: any = {};
    
    if (categoryId) updateData.category = { connect: { id: categoryId } };
    if (academicPeriodId) updateData.academicPeriod = { connect: { id: academicPeriodId } };
    if (amount !== undefined) updateData.amount = amount;
    if (dueDate) updateData.dueDate = new Date(dueDate);
    if (term) updateData.term = term;
    // if (frequencyId) updateData.frequency = { connect: { id: frequencyId } };
    if (installments) updateData.installments = installments;
    if (description !== undefined) updateData.description = description;
    
    const updatedFee = await prisma.fee.update({
      where: { id },
      data: updateData,
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentId: true,
          },
        },
        category: true,
        academicPeriod: true,
        // frequency: true,
      },
    });
    
    return NextResponse.json(updatedFee);
  } catch (error) {
    console.error("Error updating fee:", error);
    return NextResponse.json(
      { error: "Failed to update fee" },
      { status: 500 }
    );
  }
}

// PATCH: Update fee status only (disabled - donations only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { id } = await params;
    const body = await request.json();
    
    // Only allow status updates through PATCH
    if (!body.status) {
      return NextResponse.json(
        { error: "Fee status is required" },
        { status: 400 }
      );
    }
      // Validate the status
    if (!["PAID", "UNPAID", "PARTIAL"].includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid fee status. Valid values are: PAID, UNPAID, PARTIAL" },
        { status: 400 }
      );
    }
    
    // Check if fee exists
    const existingFee = await prisma.fee.findUnique({
      where: { id },
    });
    
    if (!existingFee) {
      return NextResponse.json(
        { error: "Fee not found" },
        { status: 404 }
      );
    }
    
    const updatedFee = await prisma.fee.update({
      where: { id },
      data: {
        status: body.status,
      },
    });
    
    return NextResponse.json(updatedFee);
  } catch (error) {
    console.error("Error updating fee status:", error);
    return NextResponse.json(
      { error: "Failed to update fee status" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a fee (disabled - donations only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { id } = await params;
    
    // Check if fee exists
    const existingFee = await prisma.fee.findUnique({
      where: { id },
    });
    
    if (!existingFee) {
      return NextResponse.json(
        { error: "Fee not found" },
        { status: 404 }
      );
    }

    if (existingFee.status === "PAID" || existingFee.status === "PARTIAL" || existingFee.paidDate) {
      return NextResponse.json(
        {
          error: "Cannot delete fee that has been paid",
          status: existingFee.status,
        },
        { status: 400 }
      );
    }
    
    await prisma.fee.delete({
      where: { id },
    });
    
    return NextResponse.json(
      { message: "Fee deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting fee:", error);
    return NextResponse.json(
      { error: "Failed to delete fee" },
      { status: 500 }
    );
  }
}