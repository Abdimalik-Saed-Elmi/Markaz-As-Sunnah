import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { adminSchema } from "@/app/validationSchema/adminSchema";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = adminSchema.safeParse(body);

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

    // Create both admin and user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create admin first
      const admin = await tx.admin.create({
        data: {
          name: body.name,
          phone: body.phone,
          email: body.email,
        },
      });

      // Create user and link to admin
      const user = await tx.user.create({
        data: {
          email: body.email,
          password: hashedPassword, // Make sure password is in the request
          role: "admin",
          adminId: admin.id
        },
      });

      return { admin, user };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating admin:", error);
    return NextResponse.json(
      { error: "Failed to create admin" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const admins = await prisma.admin.findMany({
      include: {
        user: {
          select: {
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
          }
        }
      }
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