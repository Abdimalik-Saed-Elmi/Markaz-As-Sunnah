import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateParentSchema,
  parentIdSchema,
} from "@/app/validationSchema/parentSchema";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// PATCH: Update an existing parent
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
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

    const d = validation.data;
    const updatedParent = await prisma.parent.update({
      where: { id },
      data: {
        firstName: d.firstName,
        lastName: d.lastName,
        phone: d.phone,
        email: (d.email && d.email.trim()) ? d.email : null,
        occupation: d.occupation ?? null,
      },
    });

    if (!hasPayload(updatedParent)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(updatedParent, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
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
        users: true,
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
    if (existingParent.users[0]) {
      await prisma.user.delete({
        where: { id: existingParent.users[0].id },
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
    return handlePrismaError(error);
  }
}
