import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createInvoiceSchema } from "@/app/validationSchema/financialSchema";
import { generateInvoiceNumber } from "@/lib/utils";
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

// GET: Fetch invoices (disabled - donations only)
export async function GET(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");
    const academicPeriodId = searchParams.get("academicPeriodId");
    const status = searchParams.get("status");
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 100;
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;
    
    // Build filter object
    let whereClause: any = {};
    
    if (studentId) whereClause.studentId = studentId;
    if (academicPeriodId) whereClause.academicPeriodId = academicPeriodId;
    if (status) whereClause.status = status;
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Fetch invoices with filters
    const [invoices, totalCount] = await Promise.all([
      prisma.invoice.findMany({
        where: whereClause,
        include: {
          student: {
            select: {
              firstName: true,
              lastName: true,
              studentId: true,
            },
          },
          academicPeriod: true,
          fees: {
            include: {
              category: true,
            }
          },
        },
        orderBy: {
          issueDate: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.invoice.count({
        where: whereClause,
      }),
    ]);
    
    // Calculate total pages
    const totalPages = Math.ceil(totalCount / limit);
    
    return NextResponse.json({
      invoices,
      pagination: {
        total: totalCount,
        pages: totalPages,
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

// POST: Create a new invoice (disabled - donations only)
export async function POST(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const body = await request.json();
    
    const validation = createInvoiceSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", issues: validation.error?.issues ?? [] },
        { status: 400 }
      );
    }

    type InvoiceBody = { studentId: string; academicPeriodId: string; issueDate?: string | Date; dueDate: string | Date; feeIds?: string[]; totalAmount?: number };
    const data = validation.success ? (validation.data as InvoiceBody) : undefined;
    if (!data) return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    const { studentId, academicPeriodId, issueDate, dueDate, feeIds, totalAmount } = data;
    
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
    
    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber(student?.studentId ?? "");
    
    // If no fee IDs are provided but totalAmount is, create an invoice without fees
    if (!feeIds || feeIds.length === 0) {
      if (!totalAmount) {
        return NextResponse.json(
          { error: "Total amount is required when no fees are provided" },
          { status: 400 }
        );
      }
      
      const invoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          student: { connect: { id: studentId } },
          academicPeriod: { connect: { id: academicPeriodId } },
          issueDate: new Date(issueDate || new Date()),
          dueDate: new Date(dueDate),
          totalAmount,
          status: "UNPAID",
        },
      });
      
      return NextResponse.json(invoice, { status: 201 });
    }
    
    // Verify all fee IDs exist and belong to the same student
    const fees = await prisma.fee.findMany({
      where: {
        id: { in: feeIds },
        studentId: studentId,
      },
    });
    
    if (fees.length !== feeIds.length) {
      return NextResponse.json(
        { error: "One or more fee IDs are invalid or do not belong to the student" },
        { status: 400 }
      );
    }
    
    // Calculate total amount from fees if not provided
    const calculatedTotalAmount = fees.reduce((sum, fee) => sum + fee.amount, 0);
    const finalTotalAmount = totalAmount || calculatedTotalAmount;
    
    // Create invoice with fee connections
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        student: { connect: { id: studentId } },
        academicPeriod: { connect: { id: academicPeriodId } },
        issueDate: new Date(issueDate || new Date()),
        dueDate: new Date(dueDate),
        totalAmount: finalTotalAmount,
        status: "UNPAID",
        fees: {
          connect: feeIds.map((id: any) => ({ id })),
        },
      },
      include: {
        student: true,
        academicPeriod: true,
        fees: {
          include: {
            category: true,
          },
        },
      },
    });
    
    // Update each fee to link to this invoice
    await Promise.all(
      feeIds.map((feeId: any) =>
        prisma.fee.update({
          where: { id: feeId },
          data: { invoiceId: invoice.id },
        })
      )
    );
    
    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    console.error("Error creating invoice:", error);
    return NextResponse.json(
      { error: "Failed to create invoice" },
      { status: 500 }
    );
  }
}