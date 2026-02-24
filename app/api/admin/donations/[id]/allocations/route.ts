import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getBranchIdFromSession, requireBranchIdForRole } from "@/lib/apiHelpers";
import { z } from "zod";

const allocationItemSchema = z.object({
  unitId: z.string().min(1),
  amount: z.number().nonnegative(),
});

const setAllocationsSchema = z.object({
  allocations: z.array(allocationItemSchema),
});

// GET: List allocations for a donation (ADMIN/FINANCIER, branch-scoped)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if (!isFinanceAllowed(session)) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const branchId = getBranchIdFromSession(session);
    const where: { id: string; branchId?: string | null } = { id };
    if (branchId) where.branchId = branchId;
    const donation = await prisma.donation.findFirst({
      where,
      include: {
        allocations: { include: { unit: true } },
      },
    });
    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: donation.allocations,
      donationAmount: donation.amount,
    });
  } catch (error) {
    console.error("Error fetching allocations:", error);
    return NextResponse.json(
      { error: "Failed to fetch allocations" },
      { status: 500 }
    );
  }
}

// POST: Set/replace allocations for a donation (ADMIN/FINANCIER, branch-scoped)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if (!isFinanceAllowed(session)) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }
    const forbidden = requireBranchIdForRole(session);
    if (forbidden) return forbidden;

    const { id } = await params;
    const branchId = getBranchIdFromSession(session);
    const where: { id: string; branchId?: string | null } = { id };
    if (branchId) where.branchId = branchId;
    const body = await request.json();
    const validation = setAllocationsSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const donation = await prisma.donation.findFirst({
      where,
      include: { allocations: true },
    });
    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    const total = validation.data.allocations.reduce((s, a) => s + a.amount, 0);
    if (total > donation.amount) {
      return NextResponse.json(
        {
          error: `Total allocation (${total}) cannot exceed donation amount (${donation.amount}).`,
        },
        { status: 400 }
      );
    }

    const unitIds = validation.data.allocations.map((a) => a.unitId);
    const units = await prisma.institutionUnit.findMany({
      where: { id: { in: unitIds } },
    });
    if (units.length !== new Set(unitIds).size) {
      return NextResponse.json(
        { error: "One or more unit IDs are invalid or duplicated." },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.donationAllocation.deleteMany({ where: { donationId: id } }),
      ...validation.data.allocations
        .filter((a) => a.amount > 0)
        .map((a) =>
          prisma.donationAllocation.create({
            data: {
              donationId: id,
              unitId: a.unitId,
              amount: a.amount,
            },
          })
        ),
    ]);

    const updated = await prisma.donation.findFirst({
      where,
      include: { allocations: { include: { unit: true } } },
    });

    return NextResponse.json({
      success: true,
      data: updated?.allocations ?? [],
      message: "Allocations updated successfully",
    });
  } catch (error) {
    console.error("Error setting allocations:", error);
    return NextResponse.json(
      { error: "Failed to set allocations" },
      { status: 500 }
    );
  }
}
