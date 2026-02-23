import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";

const ASSIGN_DISABLED_MSG = "Sponsor-student assignments are disabled. Donors contribute to the institution only.";

// GET - Get sponsor assignments (disabled; return 200 so UI can show message)
export async function GET(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session || !isAdminSession(session)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    success: true,
    code: "ASSIGN_DISABLED",
    message: ASSIGN_DISABLED_MSG,
    data: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
  }, { status: 200 });
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const sponsorId = searchParams.get("sponsorId");
    const studentId = searchParams.get("studentId");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (sponsorId) {
      where.sponsorId = sponsorId;
    }
    
    if (studentId) {
      where.studentId = studentId;
    }
    
    if (status) {
      where.status = status;
    }

    // Get assignments with related data
    const assignments = await prisma.sponsorStudent.findMany({
      where,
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
            phone: true,
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    // Get total count for pagination
    const total = await prisma.sponsorStudent.count({ where });

    return NextResponse.json({
      success: true,
      data: assignments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching sponsor assignments:", error);
    return NextResponse.json(
      { error: "Failed to fetch sponsor assignments" },
      { status: 500 }
    );
  }
}

// POST - Assign student to sponsor (disabled)
export async function POST(request: NextRequest) {
  return NextResponse.json({ error: ASSIGN_DISABLED_MSG }, { status: 403 });
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const {
      sponsorId,
      studentId,
      sponsorshipType,
      monthlyAmount,
      startDate,
      endDate,
      notes,
      paymentMethod,
      paymentFrequency,
      nextPaymentDate,
    } = body;

    // Validate required fields
    if (!sponsorId || !studentId || !monthlyAmount || !startDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if sponsor exists
    const sponsor = await prisma.sponsor.findUnique({
      where: { id: sponsorId },
      include: {
        sponsorStudents: {
          where: { status: "ACTIVE" },
        },
      },
    });

    if (!sponsor) {
      return NextResponse.json(
        { error: "Sponsor not found" },
        { status: 404 }
      );
    }

    const sponsorRecord = sponsor;
    // Check if student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }

    // Check if sponsor has reached max students limit
    const maxStudents = sponsorRecord?.maxStudents ?? 0;
    const studentCount = sponsorRecord?.sponsorStudents?.length ?? 0;
    if (maxStudents > 0 && studentCount >= maxStudents) {
      return NextResponse.json(
        { error: "Sponsor has reached maximum number of students" },
        { status: 400 }
      );
    }

    // Check if there's already an active sponsorship for this student
    const existingActiveSponsorship = await prisma.sponsorStudent.findFirst({
      where: {
        studentId,
        status: "ACTIVE",
      },
    });

    if (existingActiveSponsorship) {
      return NextResponse.json(
        { error: "Student already has an active sponsorship" },
        { status: 400 }
      );
    }

    // Check if there's already an active sponsorship between this sponsor and student
    const existingSponsorship = await prisma.sponsorStudent.findFirst({
      where: {
        sponsorId,
        studentId,
        status: "ACTIVE",
      },
    });

    if (existingSponsorship) {
      return NextResponse.json(
        { error: "This sponsor is already actively sponsoring this student" },
        { status: 400 }
      );
    }

    // Create sponsorship assignment
    const assignment = await prisma.sponsorStudent.create({
      data: {
        sponsorId,
        studentId,
        sponsorshipType: sponsorshipType || "FULL_TUITION",
        monthlyAmount: parseFloat(monthlyAmount),
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        status: "ACTIVE",
        notes,
        paymentMethod,
        paymentFrequency: paymentFrequency || "MONTHLY",
        nextPaymentDate: nextPaymentDate ? new Date(nextPaymentDate) : null,
        totalPaid: 0,
      },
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
    });

    return NextResponse.json({
      success: true,
      data: assignment,
      message: "Student assigned to sponsor successfully",
    });
  } catch (error) {
    console.error("Error assigning student to sponsor:", error);
    return NextResponse.json(
      { error: "Failed to assign student to sponsor" },
      { status: 500 }
    );
  }
} 