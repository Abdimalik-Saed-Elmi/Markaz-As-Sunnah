import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { adminSchema } from "@/app/validationSchema/adminSchema";

// POST: Create a new admin
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = adminSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Validate required fields

    const admin = await prisma.admin.create({
      data: {
        name: body.name,
        phone: body.phone,
        email: body.email,
      },
    });

    return NextResponse.json(admin, { status: 201 });
  } catch (error) {
    console.error("Error creating admin:", error);
    return NextResponse.json(
      { error: "Failed to create admin" },
      { status: 500 }
    );
  }
}

// GET: Fetch all admins
export async function GET(request: NextRequest) {
  try {
    const admins = await prisma.admin.findMany({
      include: {
        User: true,
      },
    });

    return NextResponse.json(admins, { status: 200 });
  } catch (error) {
    console.error("Error fetching admins:", error);
    return NextResponse.json(
      { error: "Failed to fetch admins" },
      { status: 500 }
    );
  }
}
