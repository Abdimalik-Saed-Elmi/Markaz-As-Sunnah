import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createFeeCategorySchema } from "@/app/validationSchema/financialSchema";

// GET: Fetch all fee categories
export async function GET(request: NextRequest) {
  try {
    const categories = await prisma.feeCategory.findMany({
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Error fetching fee categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch fee categories" },
      { status: 500 }
    );
  }
}

// POST: Create a new fee category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validation = createFeeCategorySchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", issues: validation.error.issues },
        { status: 400 }
      );
    }
    
    const { name, description, isRequired } = validation.data;
    
    // Check if category with same name already exists
    const existingCategory = await prisma.feeCategory.findUnique({
      where: {
        name,
      },
    });
    
    if (existingCategory) {
      return NextResponse.json(
        { error: "A fee category with this name already exists" },
        { status: 409 }
      );
    }
    
    const category = await prisma.feeCategory.create({
      data: {
        name,
        description,
        isRequired: isRequired ?? true,
      },
    });
    
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Error creating fee category:", error);
    return NextResponse.json(
      { error: "Failed to create fee category" },
      { status: 500 }
    );
  }
}