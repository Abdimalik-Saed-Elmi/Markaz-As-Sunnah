import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { admin: true }
    });

    if (!user || user.role !== 'admin' || !user.admin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    // Get recent fee payments (last 10)
    const recentFees = await prisma.fee.findMany({
      where: {
        status: {
          in: ['PAID', 'PARTIAL', 'UNPAID']
        }
      },
      include: {
        student: true
      },
      orderBy: {
        updatedAt: 'desc'
      },
      take: 10
    });

    const formattedFees = recentFees.map(fee => ({
      id: fee.id,
      student: `${fee.student.firstName} ${fee.student.lastName}`,
      amount: fee.amount,
      dueDate: fee.dueDate,
      status: fee.status
    }));

    return NextResponse.json(formattedFees);

  } catch (error) {
    console.error("Error fetching recent fees:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 