import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";

// GET - Get sponsor by ID with detailed information
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const sponsor = await prisma.sponsor.findUnique({
      where: { id },
      include: {
        sponsorStudents: {
          include: {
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
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            sponsorStudents: {
              where: { status: "ACTIVE" },
            },
          },
        },
      },
    });

    if (!sponsor) {
      return NextResponse.json(
        { error: "Sponsor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: sponsor,
    });
  } catch (error) {
    console.error("Error fetching sponsor:", error);
    return NextResponse.json(
      { error: "Failed to fetch sponsor" },
      { status: 500 }
    );
  }
}

// PUT - Update sponsor
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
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
      status,
    } = body;

    // Check if sponsor exists
    const existingSponsor = await prisma.sponsor.findUnique({
      where: { id },
    });

    if (!existingSponsor) {
      return NextResponse.json(
        { error: "Sponsor not found" },
        { status: 404 }
      );
    }

    // Check if email is being changed and if it already exists
    if (email && email !== existingSponsor.email) {
      const emailExists = await prisma.sponsor.findUnique({
        where: { email },
      });

      if (emailExists) {
        return NextResponse.json(
          { error: "Email already exists" },
          { status: 400 }
        );
      }
    }

    // Update sponsor
    const updatedSponsor = await prisma.sponsor.update({
      where: { id },
      data: {
        firstName,
        lastName,
        email,
        phone,
        address,
        organization,
        sponsorType,
        maxStudents: maxStudents ? parseInt(maxStudents) : null,
        monthlyBudget: monthlyBudget ? parseFloat(monthlyBudget) : null,
        totalBudget: totalBudget ? parseFloat(totalBudget) : null,
        notes,
        status,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedSponsor,
      message: "Sponsor updated successfully",
    });
  } catch (error) {
    console.error("Error updating sponsor:", error);
    return NextResponse.json(
      { error: "Failed to update sponsor" },
      { status: 500 }
    );
  }
}

// DELETE - Delete sponsor
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if sponsor exists
    const existingSponsor = await prisma.sponsor.findUnique({
      where: { id },
      include: {
        sponsorStudents: {
          where: { status: "ACTIVE" },
        },
      },
    });

    if (!existingSponsor) {
      return NextResponse.json(
        { error: "Sponsor not found" },
        { status: 404 }
      );
    }

    // Check if sponsor has active sponsorships
    if (existingSponsor.sponsorStudents.length > 0) {
      return NextResponse.json(
        { 
          error: "Cannot delete sponsor with active sponsorships. Please terminate all sponsorships first." 
        },
        { status: 400 }
      );
    }

    // Delete sponsor
    await prisma.sponsor.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Sponsor deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting sponsor:", error);
    return NextResponse.json(
      { error: "Failed to delete sponsor" },
      { status: 500 }
    );
  }
} 