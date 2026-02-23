import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";

// GET - Get payment by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const payment = await prisma.sponsorPayment.findUnique({
      where: { id },
      include: {
        sponsorStudent: {
          include: {
            sponsor: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                organization: true,
                sponsorType: true,
              },
            },
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                studentId: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: payment,
    });
  } catch (error) {
    console.error("Error fetching payment:", error);
    return NextResponse.json(
      { error: "Failed to fetch payment" },
      { status: 500 }
    );
  }
}

// PUT - Update payment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await  params;
    const body = await request.json();
    const {
      amount,
      paymentDate,
      paymentMethod,
      referenceNumber,
      description,
      status,
      receiptUrl,
    } = body;

    // Check if payment exists
    const existingPayment = await prisma.sponsorPayment.findUnique({
      where: { id },
      include: {
        sponsorStudent: true,
      },
    });

    if (!existingPayment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    // Calculate amount difference for updating total paid
    const amountDifference = parseFloat(amount) - existingPayment.amount;

    // Update payment
    const updatedPayment = await prisma.sponsorPayment.update({
      where: { id },
      data: {
        amount: parseFloat(amount),
        paymentDate: paymentDate ? new Date(paymentDate) : undefined,
        paymentMethod,
        referenceNumber,
        description,
        status,
        receiptUrl,
      },
      include: {
        sponsorStudent: {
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
        },
      },
    });

    // Update total paid amount in sponsor student relationship if status is COMPLETED
    if (status === "COMPLETED" && amountDifference !== 0) {
      await prisma.sponsorStudent.update({
        where: { id: existingPayment.sponsorStudentId },
        data: {
          totalPaid: {
            increment: amountDifference,
          },
          lastPaymentDate: paymentDate ? new Date(paymentDate) : undefined,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: updatedPayment,
      message: "Payment updated successfully",
    });
  } catch (error) {
    console.error("Error updating payment:", error);
    return NextResponse.json(
      { error: "Failed to update payment" },
      { status: 500 }
    );
  }
}

// DELETE - Delete payment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if payment exists
    const existingPayment = await prisma.sponsorPayment.findUnique({
      where: { id },
      include: {
        sponsorStudent: true,
      },
    });

    if (!existingPayment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    // Delete payment
    await prisma.sponsorPayment.delete({
      where: { id },
    });

    // Update total paid amount in sponsor student relationship if payment was completed
    if (existingPayment.status === "COMPLETED") {
      await prisma.sponsorStudent.update({
        where: { id: existingPayment.sponsorStudentId },
        data: {
          totalPaid: {
            decrement: existingPayment.amount,
          },
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Payment deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting payment:", error);
    return NextResponse.json(
      { error: "Failed to delete payment" },
      { status: 500 }
    );
  }
} 