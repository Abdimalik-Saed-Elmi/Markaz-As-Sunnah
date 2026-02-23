import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import prisma from "@/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dateRange = searchParams.get("dateRange") || "this_year";
    const grade = searchParams.get("grade") || "all";

    // Build date filter
    let dateFilter: any = {};
    const now = new Date();
    
    switch (dateRange) {
      case "this_month":
        dateFilter = {
          gte: new Date(now.getFullYear(), now.getMonth(), 1),
          lte: new Date(now.getFullYear(), now.getMonth() + 1, 0),
        };
        break;
      case "last_month":
        dateFilter = {
          gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
          lte: new Date(now.getFullYear(), now.getMonth(), 0),
        };
        break;
      case "this_quarter":
        const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
        dateFilter = {
          gte: quarterStart,
          lte: now,
        };
        break;
      case "last_quarter":
        const lastQuarterStart = new Date(now.getFullYear(), Math.floor((now.getMonth() - 3) / 3) * 3, 1);
        const lastQuarterEnd = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 0);
        dateFilter = {
          gte: lastQuarterStart,
          lte: lastQuarterEnd,
        };
        break;
      case "this_year":
        dateFilter = {
          gte: new Date(now.getFullYear(), 0, 1),
          lte: now,
        };
        break;
      case "last_year":
        dateFilter = {
          gte: new Date(now.getFullYear() - 1, 0, 1),
          lte: new Date(now.getFullYear() - 1, 11, 31),
        };
        break;
    }

    // Get students with their fees and payments
    const students = await prisma.student.findMany({
      include: {
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true,
              },
            },
          },
        },
        fees: {
          include: {
            category: true,
            academicPeriod: true,
          },
        },
      },
    });

    // Filter by grade if specified
    let filteredStudents = students;
    if (grade && grade !== "all") {
      filteredStudents = students.filter((student: any) => {
        const currentClassroom = student.studentClassroom.find(
          (sc: any) => sc.classroom.status === "ACTIVE"
        );
        return currentClassroom?.classroom.grade.gradeName === grade;
      });
    }

    // Calculate financial overview
    let totalRevenue = 0;
    let totalExpenses = 0; // This would come from an expenses table if available
    let outstandingFees = 0;
    let totalStudents = filteredStudents.length;
    let paidStudents = 0;
    let partialStudents = 0;
    let unpaidStudents = 0;
    let overdueStudents = 0;

    // Revenue breakdown
    let feePayments = 0;
    let sponsorPayments = 0;
    let otherIncome = 0;

    // Payment status tracking
    const paymentStatus = {
      paid: 0,
      partial: 0,
      unpaid: 0,
      overdue: 0,
    };

    // Outstanding by grade
    const outstandingByGradeMap = new Map();

    filteredStudents.forEach((student: any) => {
      const currentClassroom = student.studentClassroom.find(
        (sc: any) => sc.classroom.status === "ACTIVE"
      );
      const studentGrade = currentClassroom?.classroom.grade.gradeName || "Unknown";

      // Calculate student's total fees and payments
      const totalFees = student.fees.reduce((sum: number, fee: any) => sum + fee.amount, 0);
      
      // Calculate paid amount from fees that have been paid
      const totalPaid = student.fees
        .filter((fee: any) => fee.paidDate && fee.status === "PAID")
        .reduce((sum: number, fee: any) => sum + fee.amount, 0);
      
      const outstanding = totalFees - totalPaid;

      // Add to revenue
      totalRevenue += totalPaid;
      feePayments += totalPaid;

      // Add to outstanding
      outstandingFees += outstanding;

      // Determine payment status
      if (totalPaid >= totalFees && totalFees > 0) {
        paymentStatus.paid++;
        paidStudents++;
      } else if (totalPaid > 0 && totalPaid < totalFees) {
        paymentStatus.partial++;
        partialStudents++;
      } else {
        paymentStatus.unpaid++;
        unpaidStudents++;
      }

      // Check for overdue (simplified - would need due date logic)
      if (outstanding > 0) {
        paymentStatus.overdue++;
        overdueStudents++;
      }

      // Track outstanding by grade
      if (!outstandingByGradeMap.has(studentGrade)) {
        outstandingByGradeMap.set(studentGrade, {
          grade: studentGrade,
          amount: 0,
          studentCount: 0,
        });
      }
      const gradeData = outstandingByGradeMap.get(studentGrade);
      gradeData.amount += outstanding;
      gradeData.studentCount++;
    });

    // Get sponsor payments
    const sponsorPaymentsData = await prisma.sponsorPayment.findMany({
      where: {
        paymentDate: dateFilter,
        status: "COMPLETED",
      },
      include: {
        sponsorStudent: {
          include: {
            sponsor: true,
            student: true,
          },
        },
      },
    });

    sponsorPaymentsData.forEach((payment: any) => {
      sponsorPayments += payment.amount;
      totalRevenue += payment.amount;
    });

    // Calculate payment rate
    const paymentRate = totalStudents > 0 ? (paidStudents / totalStudents) * 100 : 0;

    // Calculate net income (revenue - expenses)
    const netIncome = totalRevenue - totalExpenses;

    // Generate monthly trends (last 12 months)
    const monthlyTrends: { month: string; revenue: number; expenses: number; netIncome: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

      // Get payments for this month from fees
      const monthPayments = await prisma.fee.aggregate({
        where: {
          paidDate: {
            gte: monthStart,
            lte: monthEnd,
          },
          status: "PAID",
        },
        _sum: {
          amount: true,
        },
      });

      const monthSponsorPayments = await prisma.sponsorPayment.aggregate({
        where: {
          paymentDate: {
            gte: monthStart,
            lte: monthEnd,
          },
          status: "COMPLETED",
        },
        _sum: {
          amount: true,
        },
      });

      const monthRevenue = (monthPayments._sum?.amount || 0) + (monthSponsorPayments._sum?.amount || 0);
      const monthExpenses = 0; // Would come from expenses table
      const monthNetIncome = monthRevenue - monthExpenses;

      monthlyTrends.push({
        month: monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        revenue: monthRevenue,
        expenses: monthExpenses,
        netIncome: monthNetIncome,
      });
    }

    // Top revenue sources
    const topRevenueSources = [
      {
        source: "Student Fee Payments",
        amount: feePayments,
        percentage: totalRevenue > 0 ? (feePayments / totalRevenue) * 100 : 0,
      },
      {
        source: "Sponsor Payments",
        amount: sponsorPayments,
        percentage: totalRevenue > 0 ? (sponsorPayments / totalRevenue) * 100 : 0,
      },
      {
        source: "Other Income",
        amount: otherIncome,
        percentage: totalRevenue > 0 ? (otherIncome / totalRevenue) * 100 : 0,
      },
    ].sort((a, b) => b.amount - a.amount);

    const outstandingByGrade = Array.from(outstandingByGradeMap.values());

    const financialSummary = {
      overview: {
        totalRevenue,
        totalExpenses,
        netIncome,
        outstandingFees,
        totalStudents,
        paymentRate,
      },
      revenueBreakdown: {
        feePayments,
        sponsorPayments,
        otherIncome,
      },
      monthlyTrends,
      paymentStatus,
      topRevenueSources,
      outstandingByGrade,
    };

    return NextResponse.json({
      data: financialSummary,
    });
  } catch (error) {
    console.error("Error fetching financial summary data:", error);
    return NextResponse.json(
      { error: "Failed to fetch financial summary data" },
      { status: 500 }
    );
  }
} 