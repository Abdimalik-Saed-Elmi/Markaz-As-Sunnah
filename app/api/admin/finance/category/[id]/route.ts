import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { updateFeeCategorySchema } from "@/app/validationSchema/financialSchema";

// GET: Fetch a specific category
export async function GET(
 request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
        const { id } = await params;
;

    const category = await prisma.feeCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { fees: true },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Fee category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error("Error fetching fee category:", error);
    return NextResponse.json(
      { error: "Failed to fetch fee category" },
      { status: 500 }
    );
  }
}

// PUT: Update a fee category
export async function PUT(
 request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
        const { id } = await params;
;
    const body = await request.json();
    
    const validation = updateFeeCategorySchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", issues: validation.error.issues },
        { status: 400 }
      );
    }
    
    // Check if category exists
    const existingCategory = await prisma.feeCategory.findUnique({
      where: { id },
    });
    
    if (!existingCategory) {
      return NextResponse.json(
        { error: "Fee category not found" },
        { status: 404 }
      );
    }
    
    // Check if new name would create a duplicate (only if name is being changed)
    if (body.name && body.name !== existingCategory.name) {
      const duplicateName = await prisma.feeCategory.findUnique({
        where: {
          name: body.name,
        },
      });
      
      if (duplicateName) {
        return NextResponse.json(
          { error: "A fee category with this name already exists" },
          { status: 409 }
        );
      }
    }
    
    const updatedCategory = await prisma.feeCategory.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        isRequired: body.isRequired,
      },
    });
    
    return NextResponse.json(updatedCategory);
  } catch (error) {
    console.error("Error updating fee category:", error);
    return NextResponse.json(
      { error: "Failed to update fee category" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a fee category
export async function DELETE(
 request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
        const { id } = await params;
;
    
    // Check if category exists
    const existingCategory = await prisma.feeCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { fees: true },
        },
      },
    });
    
    if (!existingCategory) {
      return NextResponse.json(
        { error: "Fee category not found" },
        { status: 404 }
      );
    }
    
    // Prevent deletion if fees are using this category
    if (existingCategory._count.fees > 0) {
      return NextResponse.json(
        { 
          error: "Cannot delete fee category with associated fees", 
          count: existingCategory._count.fees 
        },
        { status: 400 }
      );
    }
    
    await prisma.feeCategory.delete({
      where: { id },
    });
    
    return NextResponse.json(
      { message: "Fee category deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting fee category:", error);
    return NextResponse.json(
      { error: "Failed to delete fee category" },
      { status: 500 }
    );
  }
}