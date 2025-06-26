import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateParentSchema,
  parentIdSchema,
} from "@/app/validationSchema/parentSchema";

// PATCH: Update an existing parent
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateParentSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if parent exists
    const existingParent = await prisma.parent.findUnique({
      where: { id },
    });

    if (!existingParent) {
      return NextResponse.json({ error: "Parent not found" }, { status: 404 });
    }

    // Update the parent
    const updatedParent = await prisma.parent.update({
      where: { id },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone,
        email: body.email || null,
        occupation: body.occupation || null,
      },
    });

    return NextResponse.json(updatedParent, { status: 200 });
  } catch (error) {
    console.error("Error updating parent:", error);
    return NextResponse.json(
      { error: "Failed to update parent" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a parent
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = parentIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if parent exists and include associated students
    const existingParent = await prisma.parent.findUnique({
      where: { id },
      include: {
        students: true,
        user: true,
      },
    });

    if (!existingParent) {
      return NextResponse.json({ error: "Parent not found" }, { status: 404 });
    }

    // Check if there are associated students
    if (existingParent.students.length > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete parent that has associated students",
          students: existingParent.students.map((student) => ({
            id: student.id,
            name: `${student.firstName} ${student.lastName}`,
          })),
          count: existingParent.students.length,
        },
        { status: 409 } // 409 Conflict
      );
    }

    // Delete associated user account if it exists
    if (existingParent.user) {
      await prisma.user.delete({
        where: { id: existingParent.user.id },
      });
    }

    // Delete the parent if no associations exist
    await prisma.parent.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Parent deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting parent:", error);
    return NextResponse.json(
      { error: "Failed to delete parent" },
      { status: 500 }
    );
  }
}
