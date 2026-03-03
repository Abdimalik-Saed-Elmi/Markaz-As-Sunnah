import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { updateAcademicPeriodSchema } from "@/app/validationSchema/academicPeriodSchema";

// GET: Fetch a specific academic period by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const academicPeriod = await prisma.academicPeriod.findUnique({
      where: { id },
    });

    if (!academicPeriod) {
      return NextResponse.json(
        { error: "Academic period not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(academicPeriod, { status: 200 });
  } catch (error) {
    console.error("Error fetching academic period:", error);
    return NextResponse.json(
      { error: "Failed to fetch academic period" },
      { status: 500 }
    );
  }
}

// PATCH: Update an existing academic period
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const validation = updateAcademicPeriodSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }
    const data = validation.data;
    if (!data || Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "Request body is required" },
        { status: 400 }
      );
    }

    // Check if academic period exists
    const existingPeriod = await prisma.academicPeriod.findUnique({
      where: { id },
    });

    if (!existingPeriod) {
      return NextResponse.json(
        { error: "Academic period not found" },
        { status: 404 }
      );
    }

    // If updating academicYear or term, check for duplicates
    if (data.academicYear && data.term) {
      const duplicate = await prisma.academicPeriod.findFirst({
        where: {
          academicYear: data.academicYear,
          term: data.term,
          id: { not: id },
        },
      });

      if (duplicate) {
        return NextResponse.json(
          { error: "An academic period for this academic year and term already exists" },
          { status: 409 }
        );
      }
    }

    // Prepare data for update
    const updateData = {
      ...(data.academicYear && { academicYear: data.academicYear }),
      ...(data.term && { term: data.term }),
      ...(data.status && { status: data.status }),
      ...(data.startDate && { startDate: new Date(data.startDate) }),
      ...(data.endDate && { endDate: new Date(data.endDate) }),
    };

    const updatedPeriod = await prisma.academicPeriod.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(updatedPeriod, { status: 200 });
  } catch (error) {
    console.error("Error updating academic period:", error);
    return NextResponse.json(
      { error: "Failed to update academic period" },
      { status: 500 }
    );
  }
}

// DELETE: Delete an academic period
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if academic period exists
    const existingPeriod = await prisma.academicPeriod.findUnique({
      where: { id },
    });

    if (!existingPeriod) {
      return NextResponse.json(
        { error: "Academic period not found" },
        { status: 404 }
      );
    }

    // Before deleting, check if there are related records
    const classroomCount = await prisma.classroom.count({
      where: { academicPeriodId: id },
    });

    const examCount = await prisma.exam.count({
      where: { academicPeriodId: id },
    });

    const feeCount = await prisma.fee.count({
      where: { academicPeriodId: id },
    });

    const invoiceCount = await prisma.invoice.count({
      where: { academicPeriodId: id },
    });

    if (classroomCount > 0 || examCount > 0 || feeCount > 0 || invoiceCount > 0) {
      return NextResponse.json(
        { 
          error: "Cannot delete academic period with associated records",
          details: {
            classrooms: classroomCount,
            exams: examCount,
            fees: feeCount,
            invoices: invoiceCount,
          }
        },
        { status: 400 }
      );
    }

    // Delete the academic period
    await prisma.academicPeriod.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Academic period deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting academic period:", error);
    return NextResponse.json(
      { error: "Failed to delete academic period" },
      { status: 500 }
    );
  }
}