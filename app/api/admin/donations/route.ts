import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getBranchIdFromSession, requireBranchIdForRole } from "@/lib/apiHelpers";
import { z } from "zod";
import { startOfDay, endOfDay } from "date-fns";

const createDonationSchema = z.object({
  sponsorId: z.string().min(1, "Donor (sponsor) ID is required"),
  amount: z.number().positive("Amount must be positive"),
  currency: z.string().optional(),
  method: z.string().optional(),
  reference: z.string().optional(),
  donatedAt: z.string().or(z.date()).optional(),
  notes: z.string().optional(),
});

// GET: List donations with optional filters (ADMIN/FINANCIER, branch-scoped)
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
    const sponsorId = searchParams.get("sponsorId");
    const fromRaw = searchParams.get("from")?.trim() || null;
    const toRaw = searchParams.get("to")?.trim() || null;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: Prisma.DonationWhereInput = {};
    if (branchId) where.OR = [{ branchId }, { branchId: null }];
    if (sponsorId) where.sponsorId = sponsorId;
    const fromDate = fromRaw ? new Date(fromRaw) : null;
    const toDate = toRaw ? new Date(toRaw) : null;
    const fromValid = fromDate && !Number.isNaN(fromDate.getTime());
    const toValid = toDate && !Number.isNaN(toDate.getTime());
    if (fromValid || toValid) {
      const range: { gte?: Date; lte?: Date } = {};
      if (fromValid) range.gte = startOfDay(fromDate!);
      if (toValid) range.lte = endOfDay(toDate!);
      if (Object.keys(range).length > 0) where.donatedAt = range;
    }

    const [donations, total] = await Promise.all([
      prisma.donation.findMany({
        where,
        include: {
          sponsor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              organization: true,
            },
          },
          allocations: {
            include: { unit: true },
          },
        },
        orderBy: { donatedAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.donation.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: donations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching donations:", error);
    return NextResponse.json(
      { error: "Failed to fetch donations" },
      { status: 500 }
    );
  }
}

// POST: Create a donation (ADMIN/FINANCIER, branch from session)
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const validation = createDonationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const branchId = getBranchIdFromSession(session);
    const sponsor = await prisma.sponsor.findUnique({
      where: { id: validation.data.sponsorId },
    });
    if (!sponsor) {
      return NextResponse.json({ error: "Donor (sponsor) not found" }, { status: 404 });
    }

    const donatedAt = validation.data.donatedAt
      ? new Date(validation.data.donatedAt)
      : new Date();

    const donation = await prisma.donation.create({
      data: {
        sponsorId: validation.data.sponsorId,
        amount: validation.data.amount,
        currency: validation.data.currency || "USD",
        method: validation.data.method,
        reference: validation.data.reference,
        donatedAt,
        notes: validation.data.notes,
        branchId: branchId ?? undefined,
      },
      include: {
        sponsor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: donation,
      message: "Donation recorded successfully",
    });
  } catch (error) {
    console.error("Error creating donation:", error);
    return NextResponse.json(
      { error: "Failed to create donation" },
      { status: 500 }
    );
  }
}
