import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createUserSchema } from "@/app/validationSchema/userSchema";
import bcrypt from "bcryptjs";

// POST: Create a new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if a user with the same email or studentId already exists
    if (body.studentId) {
      const existingStudentId = await prisma.user.findFirst({
        where: { studentId: body.studentId },
      });

      if (existingStudentId) {
        return NextResponse.json(
          { error: "This Student already exists" },
          { status: 409 }
        );
      }
    }

    const existingEmail = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(body.password, 12);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        password: hashedPassword,
        role: body.role,
        image: body.image,
        studentId: body.studentId,
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}

// GET: Fetch all users remains unchanged
export async function GET(request: NextRequest) {
  try {
    const student = await prisma.user.findMany({
      where: {
        role: "student",
      },
      include: {
        student: true,
      },
    });

    return NextResponse.json(student, { status: 200 });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
