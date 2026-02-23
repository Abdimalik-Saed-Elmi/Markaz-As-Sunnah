import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

// GET: Generate financial reports (fee reports disabled - donations only)
export async function GET(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get("type") || "summary";
    const academicPeriodId = searchParams.get("academicPeriodId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (startDate != null && startDate !== "") {
      dateFilter.gte = new Date(startDate as string);
    }
    if (endDate != null && endDate !== "") {
      dateFilter.lte = new Date(endDate as string);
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

      case "fee-distribution":
        return await generateFeeDistributionReport(academicPeriodId, dateFilter);

      case "payment-activity":
        return await generatePaymentActivityReport(academicPeriodId, dateFilter);
        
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

  // Sponsor Payments statistics
  const sponsorPaymentWhereClause: any = {};
  if (dateFilter && Object.keys(dateFilter).length > 0) {
    sponsorPaymentWhereClause.paymentDate = dateFilter;
  }
  
  const [totalSponsorPayments, completedSponsorPayments, pendingSponsorPayments] = await Promise.all([
    prisma.sponsorPayment.aggregate({
      where: sponsorPaymentWhereClause,
      _sum: { amount: true },
      _count: true,
    }),
    prisma.sponsorPayment.aggregate({
      where: {
        ...sponsorPaymentWhereClause,
        status: "COMPLETED",
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.sponsorPayment.aggregate({
      where: {
        ...sponsorPaymentWhereClause,
        status: "PENDING",
      },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  // Active sponsorships count
  const activeSponsorships = await prisma.sponsorStudent.count({
    where: {
      status: "ACTIVE",
    },
  });
  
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
    sponsorPayments: {
      total: {
        count: totalSponsorPayments._count,
        amount: totalSponsorPayments._sum.amount || 0,
      },
      completed: {
        count: completedSponsorPayments._count,
        amount: completedSponsorPayments._sum.amount || 0,
      },
      pending: {
        count: pendingSponsorPayments._count,
        amount: pendingSponsorPayments._sum.amount || 0,
      },
      activeSponsorships: activeSponsorships,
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

async function generateFeeDistributionReport(academicPeriodId?: string | null, dateFilter?: any) {
  try {
    // Build where clause
    const whereClause: any = {};
    if (academicPeriodId) whereClause.academicPeriodId = academicPeriodId;
    if (dateFilter && Object.keys(dateFilter).length > 0) whereClause.dueDate = dateFilter;

    // Get fee distribution by category
    const feeDistribution = await prisma.fee.groupBy({
      by: ['categoryId'],
      where: whereClause,
      _sum: {
        amount: true,
      },
      _count: true,
    });

    // Get category details
    const categoryIds = feeDistribution.map(item => item.categoryId);
    const categories = await prisma.feeCategory.findMany({
      where: {
        id: { in: categoryIds },
      },
      select: {
        id: true,
        name: true,
      },
    });

    // Combine data
    const distributionData = feeDistribution.map(item => {
      const category = categories.find(cat => cat.id === item.categoryId);
      return {
        category: category?.name || 'Unknown',
        amount: item._sum.amount || 0,
        count: item._count,
      };
    });

    // Calculate total for percentages
    const totalAmount = distributionData.reduce((sum, item) => sum + item.amount, 0);

    // Add percentages
    const finalData = distributionData.map(item => ({
      ...item,
      percentage: totalAmount > 0 ? (item.amount / totalAmount) * 100 : 0,
    }));

    return NextResponse.json({
      reportType: "fee-distribution",
      timestamp: new Date(),
      data: finalData,
      total: totalAmount,
    });
  } catch (error) {
    console.error("Error generating fee distribution report:", error);
    return NextResponse.json(
      { error: "Failed to generate fee distribution report" },
      { status: 500 }
    );
  }
}

async function generatePaymentActivityReport(academicPeriodId?: string | null, dateFilter?: any) {
  try {
    // Get recent fee payments (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentFeePayments = await prisma.fee.findMany({
      where: {
        status: { in: ["PAID", "PARTIAL"] },
        paidDate: {
          gte: thirtyDaysAgo,
        },
        ...(academicPeriodId && { academicPeriodId }),
      },
      select: {
        amount: true,
        paidDate: true,
        paymentMethod: true,
        status: true,
      },
      orderBy: {
        paidDate: 'desc',
      },
      take: 50, // Limit to 50 most recent payments
    });

    // Get recent sponsor payments
    const recentSponsorPayments = await prisma.sponsorPayment.findMany({
      where: {
        status: "COMPLETED",
        paymentDate: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        amount: true,
        paymentDate: true,
        paymentMethod: true,
      },
      orderBy: {
        paymentDate: 'desc',
      },
      take: 50,
    });

    // Combine and format data
    const allPayments = [
      ...recentFeePayments.map(payment => ({
        ...payment,
        type: 'fee',
        date: payment.paidDate || new Date(),
      })),
      ...recentSponsorPayments.map(payment => ({
        ...payment,
        type: 'sponsor',
        date: payment.paymentDate,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Group by date for daily totals
    const dailyTotals = allPayments.reduce((acc, payment) => {
      const date = new Date(payment.date).toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          date,
          totalAmount: 0,
          feeAmount: 0,
          sponsorAmount: 0,
          paymentCount: 0,
        };
      }
      acc[date].totalAmount += payment.amount;
      acc[date].paymentCount += 1;
      
      if (payment.type === 'fee') {
        acc[date].feeAmount += payment.amount;
      } else {
        acc[date].sponsorAmount += payment.amount;
      }
      
      return acc;
    }, {} as Record<string, any>);

    // Convert to array and sort by date
    const activityData = Object.values(dailyTotals)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-14); // Last 14 days

    return NextResponse.json({
      reportType: "payment-activity",
      timestamp: new Date(),
      data: activityData,
      recentPayments: allPayments.slice(0, 10), // 10 most recent payments
    });
  } catch (error) {
    console.error("Error generating payment activity report:", error);
    return NextResponse.json(
      { error: "Failed to generate payment activity report" },
      { status: 500 }
    );
  }
}