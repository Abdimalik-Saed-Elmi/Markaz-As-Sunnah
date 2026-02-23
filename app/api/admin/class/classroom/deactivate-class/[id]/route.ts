import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);

    // Check authorization
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;

    const classroomId = id;
    const body = await request.json();
    const { status } = body;

    // Validate status value
    if (!status || !["ACTIVE", "INACTIVE"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value. Must be ACTIVE or INACTIVE" },
        { status: 400 }
      );
    }

    // Update classroom status
    const classroom = await prisma.classroom.update({
      where: { id: classroomId },
      data: {
        status: status as "ACTIVE" | "INACTIVE",
      },
    });

    return NextResponse.json(classroom, { status: 200 });
  } catch (error) {
    console.error("Error updating classroom status:", error);
    return NextResponse.json(
      { error: "Failed to update classroom status" },
      { status: 500 }
    );
  }
}
