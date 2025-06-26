import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";

// POST: Create a new academic period
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Add validation here - ideally with a schema validation library like zod
    if (!body.name || !body.academicYear || !body.term) {
      return NextResponse.json(
        { error: "Missing required fields: name, academicYear, or term" },
        { status: 400 }
      );
    }
    
    // Check if an academic period with the same academic year and term already exists
    const existingPeriod = await prisma.academicPeriod.findFirst({
      where: {
        academicYear: body.academicYear,
        term: body.term,
      },
    });

    if (existingPeriod) {
      return NextResponse.json(
        { error: "An academic period for this academic year and term already exists" },
        { status: 409 }
      );
    }

    const academicPeriod = await prisma.academicPeriod.create({
      data: {
        name: body.name,
        academicYear: body.academicYear,
        term: body.term,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        status: body.status || "active", // Default to "active" as requested
      },
    });

    return NextResponse.json(academicPeriod, { status: 201 });
  } catch (error) {
    console.error("Error creating academic period:", error);
    return NextResponse.json(
      { error: "Failed to create academic period" },
      { status: 500 }
    );
  }
}

// GET: Fetch all academic periods
export async function GET(request: NextRequest) {
  try {
    const academicPeriods = await prisma.academicPeriod.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(academicPeriods, { status: 200 });
  } catch (error) {
    console.error("Error fetching academic periods:", error);
    return NextResponse.json(
      { error: "Failed to fetch academic periods" },
      { status: 500 }
    );
  }
}