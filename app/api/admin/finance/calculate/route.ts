import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/prisma/client';
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

export async function GET(req: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    const academicPeriodId = searchParams.get('academicPeriodId');

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 });
    }

    // Build where clause
    const whereClause: any = {
      studentId,
      isActive: true,
    };

    if (academicPeriodId) {
      whereClause.academicPeriodId = academicPeriodId;
    }

    // Get all active fees for the student
    const studentFees = await prisma.studentFee.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
          },
        },
        academicPeriod: {
          select: {
            id: true,
            academicYear: true,
            term: true,
          },
        },
      },
      orderBy: { effectiveFrom: 'desc' },
    });

    if (studentFees.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          student: null,
          fees: [],
          calculation: {
            baseTuition: 0,
            totalScholarships: 0,
            totalDiscounts: 0,
            totalSpecialFees: 0,
            effectiveAmount: 0,
            savings: 0,
          },
          academicPeriods: [],
        },
        message: 'No active fees found for this student'
      });
    }

    const student = studentFees[0].student;

    // Group fees by academic period
    const feesByPeriod = studentFees.reduce((acc, fee) => {
      const periodKey = fee.academicPeriodId;
      if (!acc[periodKey]) {
        acc[periodKey] = {
          academicPeriod: fee.academicPeriod,
          fees: [],
          baseTuition: 0,
          scholarships: [],
          discounts: [],
          specialFees: [],
        };
      }
      
      acc[periodKey].fees.push(fee);
      
      switch (fee.feeType) {
        case 'TUITION':
          acc[periodKey].baseTuition = fee.amount;
          break;
        case 'SCHOLARSHIP':
          acc[periodKey].scholarships.push(fee);
          break;
        case 'DISCOUNT':
          acc[periodKey].discounts.push(fee);
          break;
        case 'SPECIAL_FEE':
          acc[periodKey].specialFees.push(fee);
          break;
      }
      
      return acc;
    }, {} as any);

    // Calculate totals for each period
    const calculations = Object.values(feesByPeriod).map((period: any) => {
      const totalScholarships = period.scholarships.reduce((sum: number, fee: any) => sum + fee.amount, 0);
      const totalDiscounts = period.discounts.reduce((sum: number, fee: any) => sum + fee.amount, 0);
      const totalSpecialFees = period.specialFees.reduce((sum: number, fee: any) => sum + fee.amount, 0);
      const effectiveAmount = Math.max(0, period.baseTuition - totalScholarships - totalDiscounts + totalSpecialFees);
      const savings = totalScholarships + totalDiscounts;

      return {
        academicPeriod: period.academicPeriod,
        fees: period.fees,
        calculation: {
          baseTuition: period.baseTuition,
          totalScholarships,
          totalDiscounts,
          totalSpecialFees,
          effectiveAmount,
          savings,
          breakdown: {
            scholarships: period.scholarships.map((fee: any) => ({
              id: fee.id,
              amount: fee.amount,
              description: fee.description,
            })),
            discounts: period.discounts.map((fee: any) => ({
              id: fee.id,
              amount: fee.amount,
              description: fee.description,
            })),
            specialFees: period.specialFees.map((fee: any) => ({
              id: fee.id,
              amount: fee.amount,
              description: fee.description,
            })),
          },
        },
      };
    });

    // Overall totals
    const overallTotals = calculations.reduce(
      (acc, calc) => ({
        baseTuition: acc.baseTuition + calc.calculation.baseTuition,
        totalScholarships: acc.totalScholarships + calc.calculation.totalScholarships,
        totalDiscounts: acc.totalDiscounts + calc.calculation.totalDiscounts,
        totalSpecialFees: acc.totalSpecialFees + calc.calculation.totalSpecialFees,
        effectiveAmount: acc.effectiveAmount + calc.calculation.effectiveAmount,
        savings: acc.savings + calc.calculation.savings,
      }),
      {
        baseTuition: 0,
        totalScholarships: 0,
        totalDiscounts: 0,
        totalSpecialFees: 0,
        effectiveAmount: 0,
        savings: 0,
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        student,
        academicPeriods: calculations,
        overallTotals,
        metadata: {
          totalPeriodsWithFees: calculations.length,
          hasScholarships: overallTotals.totalScholarships > 0,
          hasDiscounts: overallTotals.totalDiscounts > 0,
          hasSpecialFees: overallTotals.totalSpecialFees > 0,
          effectiveSavingsPercentage: overallTotals.baseTuition > 0 
            ? Math.round((overallTotals.savings / overallTotals.baseTuition) * 100) 
            : 0,
        },
      },
    });

  } catch (error: unknown) {
    console.error('Error calculating student fees:', error);
    const msg = error instanceof Error ? (error as Error).message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
