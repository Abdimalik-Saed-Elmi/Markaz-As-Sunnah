import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { financeManagerSchema } from "@/app/validationSchema/financeManagerSchema";

// POST: Create a new financeManager
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = financeManagerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Validate required fields

    const financeManager = await prisma.financeManager.create({
      data: {
        name: body.name,
        phone: body.phone,
        email: body.email,
      },
    });

    return NextResponse.json(financeManager, { status: 201 });
  } catch (error) {
    console.error("Error creating financeManager:", error);
    return NextResponse.json(
      { error: "Failed to create financeManager" },
      { status: 500 }
    );
  }
}

// GET: Fetch all financeManagers
export async function GET(request: NextRequest) {
  try {
    const financeManagers = await prisma.financeManager.findMany({
      include: {
        User: true,
      },
    });

    return NextResponse.json(financeManagers, { status: 200 });
  } catch (error) {
    console.error("Error fetching financeManagers:", error);
    return NextResponse.json(
      { error: "Failed to fetch financeManagers" },
      { status: 500 }
    );
  }
}
