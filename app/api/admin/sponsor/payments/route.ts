import { NextRequest, NextResponse } from "next/server";
import prisma  from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";

// GET - List sponsor payments with filtering
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sponsorStudentId = searchParams.get("sponsorStudentId");
    const sponsorId = searchParams.get("sponsorId");
    const studentId = searchParams.get("studentId");
    const status = searchParams.get("status");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (sponsorStudentId) {
      where.sponsorStudentId = sponsorStudentId;
    }
    
    if (status) {
      where.status = status;
    }
    
    if (startDate || endDate) {
      where.paymentDate = {};
      if (startDate) where.paymentDate.gte = new Date(startDate);
      if (endDate) where.paymentDate.lte = new Date(endDate);
    }

    // Get payments with related data
    const payments = await prisma.sponsorPayment.findMany({
      where,
      include: {
        sponsorStudent: {
          include: {
            sponsor: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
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
              },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: { paymentDate: "desc" },
    });

    // Get total count for pagination
    const total = await prisma.sponsorPayment.count({ where });

    return NextResponse.json({
      success: true,
      data: payments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching sponsor payments:", error);
    return NextResponse.json(
      { error: "Failed to fetch sponsor payments" },
      { status: 500 }
    );
  }
}

// POST - Create new sponsor payment
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      sponsorStudentId,
      amount,
      paymentDate,
      paymentMethod,
      referenceNumber,
      description,
      status,
      receiptUrl,
    } = body;

    // Validate required fields
    if (!sponsorStudentId || !amount || !paymentDate || !paymentMethod) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if sponsor student relationship exists
    const sponsorStudent = await prisma.sponsorStudent.findUnique({
      where: { id: sponsorStudentId },
    });

    if (!sponsorStudent) {
      return NextResponse.json(
        { error: "Sponsor-student relationship not found" },
        { status: 404 }
      );
    }

    // Create payment
    const payment = await prisma.sponsorPayment.create({
      data: {
        sponsorStudentId,
        amount: parseFloat(amount),
        paymentDate: new Date(paymentDate),
        paymentMethod,
        referenceNumber,
        description,
        status: status || "COMPLETED",
        receiptUrl,
        processedBy: session.user.email || "Unknown",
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

    // Update total paid amount in sponsor student relationship
    if (status === "COMPLETED") {
      await prisma.sponsorStudent.update({
        where: { id: sponsorStudentId },
        data: {
          totalPaid: {
            increment: parseFloat(amount),
          },
          lastPaymentDate: new Date(paymentDate),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: payment,
      message: "Sponsor payment recorded successfully",
    });
  } catch (error) {
    console.error("Error creating sponsor payment:", error);
    return NextResponse.json(
      { error: "Failed to create sponsor payment" },
      { status: 500 }
    );
  }
} 