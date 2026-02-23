import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { z } from "zod";

const createDonationSchema = z.object({
  sponsorId: z.string().min(1, "Donor (sponsor) ID is required"),
  amount: z.number().positive("Amount must be positive"),
  currency: z.string().optional(),
  method: z.string().optional(),
  reference: z.string().optional(),
  donatedAt: z.string().or(z.date()).optional(),
  notes: z.string().optional(),
});

// GET: List donations with optional filters
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sponsorId = searchParams.get("sponsorId");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (sponsorId) where.sponsorId = sponsorId;
    if (from || to) {
      where.donatedAt = {};
      if (from) (where.donatedAt as Record<string, Date>).gte = new Date(from);
      if (to) (where.donatedAt as Record<string, Date>).lte = new Date(to);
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

// POST: Create a donation
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = createDonationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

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
