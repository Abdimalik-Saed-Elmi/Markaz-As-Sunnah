import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

const ASSIGN_DISABLED_MSG = "Sponsor-student assignments are disabled. Donors contribute to the institution only.";

// PUT - Update sponsor assignment (disabled)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return NextResponse.json({ error: ASSIGN_DISABLED_MSG }, { status: 403 });
  try {
    const session = await getServerSession(AuthOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const s = session;
    const user = s.user;
    if (user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const {
      sponsorshipType,
      monthlyAmount,
      endDate,
      status,
      notes,
      paymentMethod,
      paymentFrequency,
      nextPaymentDate,
      totalPaid,
    } = body;

    // Check if assignment exists
    const existingAssignment = await prisma.sponsorStudent.findUnique({
      where: { id },
    });

    if (!existingAssignment) {
      return NextResponse.json(
        { error: "Sponsorship assignment not found" },
        { status: 404 }
      );
    }

    // Update assignment
    const updatedAssignment = await prisma.sponsorStudent.update({
      where: { id },
      data: {
        sponsorshipType,
        monthlyAmount: monthlyAmount ? parseFloat(monthlyAmount) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        status,
        notes,
        paymentMethod,
        paymentFrequency,
        nextPaymentDate: nextPaymentDate ? new Date(nextPaymentDate) : undefined,
        totalPaid: totalPaid ? parseFloat(totalPaid) : undefined,
      },
      include: {
        sponsor: {
          select: {
            firstName: true,
            lastName: true,
            organization: true,
          },
        },
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentId: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedAssignment,
      message: "Sponsorship assignment updated successfully",
    });
  } catch (error) {
    console.error("Error updating sponsorship assignment:", error);
    return NextResponse.json(
      { error: "Failed to update sponsorship assignment" },
      { status: 500 }
    );
  }
}

// DELETE - Terminate sponsor assignment (disabled)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return NextResponse.json({ error: ASSIGN_DISABLED_MSG }, { status: 403 });
  try {
    const session = await getServerSession(AuthOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const s = session;
    const sessionUser = s.user;
    if (sessionUser?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const existingAssignment = await prisma.sponsorStudent.findUnique({
      where: { id },
    });

    if (!existingAssignment) {
      return NextResponse.json(
        { error: "Sponsorship assignment not found" },
        { status: 404 }
      );
    }

    // Terminate assignment by setting end date and status
    const terminatedAssignment = await prisma.sponsorStudent.update({
      where: { id },
      data: {
        endDate: new Date(),
        status: "TERMINATED",
      },
      include: {
        sponsor: {
          select: {
            firstName: true,
            lastName: true,
            organization: true,
          },
        },
        student: {
          select: {
            firstName: true,
            lastName: true,
            studentId: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: terminatedAssignment,
      message: "Sponsorship assignment terminated successfully",
    });
  } catch (error) {
    console.error("Error terminating sponsorship assignment:", error);
    return NextResponse.json(
      { error: "Failed to terminate sponsorship assignment" },
      { status: 500 }
    );
  }
} 