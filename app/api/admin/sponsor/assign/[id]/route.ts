import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

// PUT - Update sponsor assignment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

// DELETE - Terminate sponsor assignment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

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