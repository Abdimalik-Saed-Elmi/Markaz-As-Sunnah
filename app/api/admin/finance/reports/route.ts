import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";

// GET: Generate financial reports
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get("type") || "summary";
    const academicPeriodId = searchParams.get("academicPeriodId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Date filters
    const dateFilter: any = {};
    if (startDate) {
      dateFilter.gte = new Date(startDate);
    }
    if (endDate) {
      dateFilter.lte = new Date(endDate);
    }

    // Handle different report types
    switch (reportType) {
      case "summary":
        return await generateSummaryReport(academicPeriodId, dateFilter);
      
      case "collections":
        return await generateCollectionsReport(academicPeriodId, dateFilter);
      
      case "outstanding":
        return await generateOutstandingReport(academicPeriodId, dateFilter);
        
      case "category":
        return await generateCategoryReport(academicPeriodId, dateFilter);
        
      default:
        return NextResponse.json(
          { error: "Invalid report type" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Error generating financial report:", error);
    return NextResponse.json(
      { error: "Failed to generate financial report" },
      { status: 500 }
    );
  }
}

// Generate overall financial summary
async function generateSummaryReport(academicPeriodId?: string | null, dateFilter?: any) {
  // Fee statistics
  const feeWhereClause: any = {};
  if (academicPeriodId) feeWhereClause.academicPeriodId = academicPeriodId;
  if (dateFilter && Object.keys(dateFilter).length > 0) feeWhereClause.dueDate = dateFilter;
  
  // Get total fees assigned, collected, and outstanding
  const [totalFees, paidFees, partialFees, unpaidFees] = await Promise.all([
    prisma.fee.aggregate({
      where: feeWhereClause,
      _sum: { amount: true },
      _count: true,
    }),
    prisma.fee.aggregate({
      where: {
        ...feeWhereClause,
        status: "PAID",
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.fee.aggregate({
      where: {
        ...feeWhereClause,
        status: "PARTIAL",
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.fee.aggregate({
      where: {
        ...feeWhereClause,
        status: "UNPAID",
      },
      _sum: { amount: true },
      _count: true,
    }),
  ]);
  
  // Invoice statistics
  const invoiceWhereClause: any = {};
  if (academicPeriodId) invoiceWhereClause.academicPeriodId = academicPeriodId;
  if (dateFilter && Object.keys(dateFilter).length > 0) invoiceWhereClause.issueDate = dateFilter;
  
  const [totalInvoices, paidInvoices, partialInvoices, overdueInvoices] = await Promise.all([
    prisma.invoice.aggregate({
      where: invoiceWhereClause,
      _sum: { totalAmount: true },
      _count: true,
    }),
    prisma.invoice.aggregate({
      where: {
        ...invoiceWhereClause,
        status: "PAID",
      },
      _sum: { totalAmount: true },
      _count: true,
    }),
    prisma.invoice.aggregate({
      where: {
        ...invoiceWhereClause,
        status: "PARTIAL",
      },
      _sum: { totalAmount: true, paidAmount: true },
      _count: true,
    }),
    prisma.invoice.aggregate({
      where: {
        ...invoiceWhereClause,
        status: "OVERDUE",
      },
      _sum: { totalAmount: true },
      _count: true,
    }),
  ]);
  
  // Collections by payment method
  const paymentMethods = await prisma.fee.groupBy({
    by: ['paymentMethod'],
    where: {
      ...feeWhereClause,
      status: { in: ["PAID", "PARTIAL"] },
      paidDate: dateFilter,
    },
    _sum: {
      amount: true,
    },
    _count: true,
  });
  
  return NextResponse.json({
    reportType: "summary",
    timestamp: new Date(),
    fees: {
      total: {
        count: totalFees._count,
        amount: totalFees._sum.amount || 0,
      },
      paid: {
        count: paidFees._count,
        amount: paidFees._sum.amount || 0,
      },
      partial: {
        count: partialFees._count,
        amount: partialFees._sum.amount || 0,
      },
      unpaid: {
        count: unpaidFees._count,
        amount: unpaidFees._sum.amount || 0,
      },
      collectionRate: totalFees._sum.amount ? 
        ((paidFees._sum.amount || 0) / totalFees._sum.amount) * 100 : 0,
    },
    invoices: {
      total: {
        count: totalInvoices._count,
        amount: totalInvoices._sum.totalAmount || 0,
      },
      paid: {
        count: paidInvoices._count,
        amount: paidInvoices._sum.totalAmount || 0,
      },
      partial: {
        count: partialInvoices._count,
        totalAmount: partialInvoices._sum.totalAmount || 0,
        paidAmount: partialInvoices._sum.paidAmount || 0,
      },
      overdue: {
        count: overdueInvoices._count,
        amount: overdueInvoices._sum.totalAmount || 0,
      },
    },
    paymentMethods: paymentMethods.map(method => ({
      method: method.paymentMethod || "UNKNOWN",
      count: method._count,
      amount: method._sum.amount,
    })),
  });
}

// Additional report implementation functions would follow...
async function generateCollectionsReport(academicPeriodId?: string | null, dateFilter?: any) {
  // Implementation details
  return NextResponse.json({});
}

async function generateOutstandingReport(academicPeriodId?: string | null, dateFilter?: any) {
  // Implementation details
  return NextResponse.json({});
}

async function generateCategoryReport(academicPeriodId?: string | null, dateFilter?: any) {
  // Implementation details
  return NextResponse.json({});
}