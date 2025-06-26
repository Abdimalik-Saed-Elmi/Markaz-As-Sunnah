import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createFeeSchema } from "@/app/validationSchema/financialSchema";

// GET: Fetch fees with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentIdRaw = searchParams.get("studentId");
    const categoryIdRaw = searchParams.get("categoryId");
    const academicPeriodIdRaw = searchParams.get("academicPeriodId");
    const statusRaw = searchParams.get("status");
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 100;
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;
    
    const studentId = (studentIdRaw === "ALL" || !studentIdRaw) ? undefined : studentIdRaw;
    const categoryId = (categoryIdRaw === "ALL" || !categoryIdRaw) ? undefined : categoryIdRaw;
    const academicPeriodId = (academicPeriodIdRaw === "ALL" || !academicPeriodIdRaw) ? undefined : academicPeriodIdRaw;
    const status = (statusRaw === "ALL" || !statusRaw) ? undefined : statusRaw;
    
    // Build filter object
    let whereClause: any = {};
    if (studentId) whereClause.studentId = studentId;
    if (categoryId) whereClause.categoryId = categoryId;
    if (academicPeriodId) whereClause.academicPeriodId = academicPeriodId;
    if (status) whereClause.status = status;
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Fetch fees with filters
    const [fees, totalCount] = await Promise.all([
      prisma.fee.findMany({
        where: whereClause,
        include: {
          student: {
            select: {
              firstName: true,
              lastName: true,
              studentId: true,
            },
          },
          category: true,
          academicPeriod: true,
          // frequency: true,
        },
        orderBy: {
          dueDate: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.fee.count({
        where: whereClause,
      }),
    ]);
    
    // Calculate total pages
    const totalPages = Math.ceil(totalCount / limit);
    
    return NextResponse.json({
      fees,
      pagination: {
        total: totalCount,
        pages: totalPages,
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching fees:", error);
    return NextResponse.json(
      { error: "Failed to fetch fees" },
      { status: 500 }
    );
  }
}

// POST: Create a new fee record
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validation = createFeeSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", issues: validation.error.issues },
        { status: 400 }
      );
    }
    
    const {
      studentId,
      categoryId,
      academicPeriodId,
      amount,
      dueDate,
      term,
      // frequencyId,
      installments,
      description,
    } = validation.data;
    
    // Verify student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });
    
    if (!student) {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }
    
    // Verify category exists
    const category = await prisma.feeCategory.findUnique({
      where: { id: categoryId },
    });
    
    if (!category) {
      return NextResponse.json(
        { error: "Fee category not found" },
        { status: 404 }
      );
    }
    
    // Verify academic period exists
    const academicPeriod = await prisma.academicPeriod.findUnique({
      where: { id: academicPeriodId },
    });
    
    if (!academicPeriod) {
      return NextResponse.json(
        { error: "Academic period not found" },
        { status: 404 }
      );
    }
    
    // Create fee record
    const fee = await prisma.fee.create({
      data: {
        student: { connect: { id: studentId } },
        category: { connect: { id: categoryId } },
        academicPeriod: { connect: { id: academicPeriodId } },
        amount,
        dueDate: new Date(dueDate),
        term,
        status: "UNPAID",
        // frequency: frequencyId ? { connect: { id: frequencyId } } : undefined,
        installments,
        description,
      },
      include: {
        student: true,
        category: true,
        academicPeriod: true,
        // frequency: true,
      },
    });
    
    return NextResponse.json(fee, { status: 201 });
  } catch (error) {
    console.error("Error creating fee:", error);
    return NextResponse.json(
      { error: "Failed to create fee" },
      { status: 500 }
    );
  }
}