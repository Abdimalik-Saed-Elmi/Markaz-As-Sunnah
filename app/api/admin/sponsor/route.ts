import { NextRequest, NextResponse } from "next/server";
import  prisma  from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "../../auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";

// GET - List all sponsors with optional filtering
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const sponsorType = searchParams.get("sponsorType");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (sponsorType) {
      where.sponsorType = sponsorType;
    }
    
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { organization: { contains: search, mode: "insensitive" } },
      ];
    }

    // Get sponsors with student count
    const sponsors = await prisma.sponsor.findMany({
      where,
      include: {
        sponsorStudents: {
          where: { status: "ACTIVE" },
          include: {
            student: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                studentId: true,
              },
            },
          },
        },
        _count: {
          select: {
            sponsorStudents: {
              where: { status: "ACTIVE" },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    // Get total count for pagination
    const total = await prisma.sponsor.count({ where });

    return NextResponse.json({
      success: true,
      data: sponsors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching sponsors:", error);
    return NextResponse.json(
      { error: "Failed to fetch sponsors" },
      { status: 500 }
    );
  }
}

// POST - Create new sponsor
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      email,
      phone,
      address,
      organization,
      sponsorType,
      maxStudents,
      monthlyBudget,
      totalBudget,
      notes,
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingSponsor = await prisma.sponsor.findUnique({
      where: { email },
    });

    if (existingSponsor) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 }
      );
    }

    // Create sponsor
    const sponsor = await prisma.sponsor.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        address,
        organization,
        sponsorType: sponsorType || "INDIVIDUAL",
        maxStudents: maxStudents ? parseInt(maxStudents) : null,
        monthlyBudget: monthlyBudget ? parseFloat(monthlyBudget) : null,
        totalBudget: totalBudget ? parseFloat(totalBudget) : null,
        notes,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({
      success: true,
      data: sponsor,
      message: "Sponsor created successfully",
    });
  } catch (error) {
    console.error("Error creating sponsor:", error);
    return NextResponse.json(
      { error: "Failed to create sponsor" },
      { status: 500 }
    );
  }
} 