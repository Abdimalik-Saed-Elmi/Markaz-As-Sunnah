import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  userIdSchema,
  updateUserSchema,
} from "@/app/validationSchema/userSchema";

// PATCH: Update an existing user
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the ID
    const idValidation = userIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    // Validate the request body
    const validation = updateUserSchema.safeParse({ ...body, id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Check if a user with the same studentId already exists (excluding the current user)
    if (body.studentId) {
      const existingStudentId = await prisma.user.findFirst({
        where: { 
          studentId: body.studentId,
          NOT: { id: id }
        }
      });
      
      if (existingStudentId) {
        return NextResponse.json(
          { error: "This Student already exists" },
          { status: 409 }
        );
      }
    }
    
    // Check if a user with the same email already exists (excluding the current user)
    if (body.email) {
      const existingEmail = await prisma.user.findFirst({
        where: { 
          email: body.email,
          NOT: { id: id }
        }
      });
      
      if (existingEmail) {
        return NextResponse.json(
          { error: "A user with this email already exists" },
          { status: 409 }
        );
      }
    }

    // Update the user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        email: body.email,
        image: body.image,
        role: body.role,
        // Only include password if it's provided
        ...(body.password && { password: body.password }),
      },
    });

    return NextResponse.json(updatedUser, { status: 200 });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const validation = userIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Delete the user
    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "User deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    );
  }
}
