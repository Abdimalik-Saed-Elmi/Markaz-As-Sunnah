import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getBranchIdFromSession, requireBranchIdForRole } from "@/lib/apiHelpers";
import { z } from "zod";

const updateDonationSchema = z.object({
  amount: z.number().positive().optional(),
  currency: z.string().optional(),
  method: z.string().optional(),
  reference: z.string().optional(),
  donatedAt: z.string().or(z.date()).optional(),
  notes: z.string().optional(),
});

// GET: Fetch a single donation with allocations (ADMIN/FINANCIER, branch-scoped)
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
        sponsor: true,
        allocations: { include: { unit: true } },
      },
    });

    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: donation });
  } catch (error) {
    console.error("Error fetching donation:", error);
    return NextResponse.json(
      { error: "Failed to fetch donation" },
      { status: 500 }
    );
  }
}

// PATCH: Update donation (ADMIN/FINANCIER, branch-scoped)
export async function PATCH(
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
    const validation = updateDonationSchema.safeParse(body);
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

    const totalAllocated = donation.allocations.reduce((s, a) => s + a.amount, 0);
    const newAmount = validation.data.amount;
    if (newAmount !== undefined) {
      if (newAmount < totalAllocated) {
        return NextResponse.json(
          {
            error: `Amount cannot be less than already allocated total (${totalAllocated}).`,
          },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.donation.update({
      where: { id },
      data: {
        ...(validation.data.amount !== undefined && { amount: validation.data.amount }),
        ...(validation.data.currency !== undefined && { currency: validation.data.currency }),
        ...(validation.data.method !== undefined && { method: validation.data.method }),
        ...(validation.data.reference !== undefined && { reference: validation.data.reference }),
        ...(validation.data.donatedAt !== undefined && {
          donatedAt: new Date(validation.data.donatedAt),
        }),
        ...(validation.data.notes !== undefined && { notes: validation.data.notes }),
      },
      include: {
        sponsor: { select: { id: true, firstName: true, lastName: true, email: true } },
        allocations: { include: { unit: true } },
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Donation updated successfully",
    });
  } catch (error) {
    console.error("Error updating donation:", error);
    return NextResponse.json(
      { error: "Failed to update donation" },
      { status: 500 }
    );
  }
}

// DELETE: Delete donation (ADMIN/FINANCIER, branch-scoped)
export async function DELETE(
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
    const donation = await prisma.donation.findFirst({ where });
    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    await prisma.donation.delete({ where: { id } });
    return NextResponse.json({
      success: true,
      message: "Donation deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting donation:", error);
    return NextResponse.json(
      { error: "Failed to delete donation" },
      { status: 500 }
    );
  }
}
