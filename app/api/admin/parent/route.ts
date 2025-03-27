import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createParentSchema } from "@/app/validationSchema/parentSchema";

// POST: Create a new parent
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createParentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const parent = await prisma.parent.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email || null,
        phone: body.phone,
        occupation: body.occupation || null,
      },
    });

    return NextResponse.json(parent, { status: 201 });
  } catch (error) {
    console.error("Error creating parent:", error);
    return NextResponse.json(
      { error: "Failed to create parent" },
      { status: 500 }
    );
  }
}

// GET: Fetch all parents
export async function GET(request: NextRequest) {
  try {
    const parents = await prisma.parent.findMany({
      include: {
        students: true, // Assuming there's a relation to students
      },
    });

    return NextResponse.json(parents, { status: 200 });
  } catch (error) {
    console.error("Error fetching parents:", error);
    return NextResponse.json(
      { error: "Failed to fetch parents" },
      { status: 500 }
    );
  }
}
