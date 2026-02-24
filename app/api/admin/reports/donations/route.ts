import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getBranchIdFromSession, requireBranchIdForRole } from "@/lib/apiHelpers";
import { startOfDay, endOfDay } from "date-fns";

// GET: Donation summary by date range (ADMIN/FINANCIER, branch-scoped). Same branch logic as finance summary.
export async function GET(request: NextRequest) {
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

    const branchId = getBranchIdFromSession(session);
    const { searchParams } = new URL(request.url);
    const fromRaw = searchParams.get("from")?.trim() || null;
    const toRaw = searchParams.get("to")?.trim() || null;
    const unitId = searchParams.get("unitId");

    const whereDonation: Prisma.DonationWhereInput = {};
    if (branchId) whereDonation.OR = [{ branchId }, { branchId: null }];
    const fromDate = fromRaw ? new Date(fromRaw) : null;
    const toDate = toRaw ? new Date(toRaw) : null;
    const fromValid = fromDate && !Number.isNaN(fromDate.getTime());
    const toValid = toDate && !Number.isNaN(toDate.getTime());
    if (fromValid || toValid) {
      const range: { gte?: Date; lte?: Date } = {};
      if (fromValid) range.gte = startOfDay(fromDate!);
      if (toValid) range.lte = endOfDay(toDate!);
      if (Object.keys(range).length > 0) whereDonation.donatedAt = range;
    }

    const donations = await prisma.donation.findMany({
      where: whereDonation,
      include: {
        sponsor: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        allocations: { include: { unit: true } },
      },
      orderBy: { donatedAt: "desc" },
    });

    const totalDonations = donations.reduce((s, d) => s + d.amount, 0);

    const allocationWhere: Record<string, unknown> = { donationId: { in: donations.map((d) => d.id) } };
    if (unitId) allocationWhere.unitId = unitId;

    const allocations = await prisma.donationAllocation.findMany({
      where: allocationWhere,
      include: { unit: true, donation: { select: { donatedAt: true, sponsorId: true } } },
    });

    const totalAllocated = allocations.reduce((s, a) => s + a.amount, 0);

    const byUnit: { unitId: string; unitName: string; unitType: string; total: number }[] = [];
    const unitMap = new Map<string, { unitName: string; unitType: string }>();
    for (const a of allocations) {
      unitMap.set(a.unitId, { unitName: a.unit.name, unitType: a.unit.unitType });
    }
    for (const [uid, meta] of unitMap) {
      const total = allocations.filter((a) => a.unitId === uid).reduce((s, a) => s + a.amount, 0);
      byUnit.push({ unitId: uid, unitName: meta.unitName, unitType: meta.unitType, total });
    }
    byUnit.sort((a, b) => a.unitType.localeCompare(b.unitType));

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalDonations,
          totalAllocated,
          donationCount: donations.length,
        },
        byUnit,
        dateRange: { from: fromRaw || null, to: toRaw || null },
      },
    });
  } catch (error) {
    console.error("Error fetching donation report:", error);
    return NextResponse.json(
      { error: "Failed to generate donation report" },
      { status: 500 }
    );
  }
}
