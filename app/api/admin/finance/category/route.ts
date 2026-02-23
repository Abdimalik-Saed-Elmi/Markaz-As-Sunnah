import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { createFeeCategorySchema } from "@/app/validationSchema/financialSchema";
import { alwaysFeesDisabledResponse, feesDisabled200Response } from "@/lib/systemSettings";

// GET: Fetch all fee categories (disabled - donations only; returns 200 so UI can show message)
export async function GET(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session || !isAdminSession(session))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const res = feesDisabled200Response();
  return NextResponse.json(res.json, { status: res.status });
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

// POST: Create a new fee category (disabled - donations only)
export async function POST(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const body = await request.json();
    
    const validation = createFeeCategorySchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", issues: validation.error?.issues ?? [] },
        { status: 400 }
      );
    }
    const data = validation.success ? validation.data : undefined;
    if (!data) return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    const { name, description, isRequired } = data as { name: string; description?: string; isRequired?: boolean };
    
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