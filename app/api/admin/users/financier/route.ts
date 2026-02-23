import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { financierSchema } from "@/app/validationSchema/financierSchema";
import bcrypt from "bcryptjs";

// POST: Create a new financier
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = financierSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 }
      );
    }
    
    const hashedPassword = await bcrypt.hash(body.password, 12);

    // Create both finance manager and user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create finance manager first
      const financier = await tx.financier.create({
        data: {
          name: body.name,
          phone: body.phone,
          email: body.email,
        },
      });

      // Create user and link to finance manager
      const user = await tx.user.create({
        data: {
          email: body.email,
          password: hashedPassword,
          role: "financier",
          financierId: financier.id
        },
      });

      return { financier, user };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating finance manager:", error);
    return NextResponse.json(
      { error: "Failed to create finance manager" },
      { status: 500 }
    );
  }
}

// GET: Fetch all financiers
export async function GET(request: NextRequest) {
  try {
    const financiers = await prisma.financier.findMany({
      include: {
        users: {
          select: {
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
          }
        }
      }
    });

    return NextResponse.json(financiers, { status: 200 });
  } catch (error) {
    console.error("Error fetching financiers:", error);
    return NextResponse.json(
      { error: "Failed to fetch financiers" },
      { status: 500 }
    );
  }
}
