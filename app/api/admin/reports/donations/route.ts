import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

// GET: Donation summary by date range and optionally by unit
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    const role = session?.user?.role as string;
    const allowedRoles = ["admin", "GLOBAL_SUPER_ADMIN", "BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"];
    if (!session || !allowedRoles.includes(role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const unitId = searchParams.get("unitId");

    const whereDonation: Record<string, unknown> = {};
    if (from || to) {
      whereDonation.donatedAt = {};
      if (from) (whereDonation.donatedAt as Record<string, Date>).gte = new Date(from);
      if (to) (whereDonation.donatedAt as Record<string, Date>).lte = new Date(to);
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
        dateRange: { from: from || null, to: to || null },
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
