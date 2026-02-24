import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/prisma/client';
import { StudentFeeType } from '@prisma/client';
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

export async function GET(req: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { searchParams } = new URL(req.url);
    const academicPeriodId = searchParams.get('academicPeriodId');
    const feeTypeParam = searchParams.get('feeType');
    const includeInactive = searchParams.get('includeInactive') === 'true';

    // Validate feeType if provided
    const feeType = feeTypeParam as StudentFeeType | null;
    if (feeTypeParam && !Object.values(StudentFeeType).includes(feeTypeParam as StudentFeeType)) {
      return NextResponse.json({ error: 'Invalid fee type' }, { status: 400 });
    }

    // Build where clause for academic period filter
    const academicPeriodFilter: any = {};
    if (academicPeriodId) {
      academicPeriodFilter.academicPeriodId = academicPeriodId;
    }

    // Build where clause for student fees
    const feeWhereClause: any = {
      ...academicPeriodFilter,
      ...(feeType && { feeType }),
      ...(includeInactive ? {} : { isActive: true }),
    };

    // Get all students with their fee information
    const students = await prisma.student.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentId: true,
        feeAmount: true,
        status: true,
        studentFee: {
          where: feeWhereClause,
          include: {
            academicPeriod: {
              select: {
                id: true,
                academicYear: true,
                term: true,
              },
            },
          },
          orderBy: { effectiveFrom: 'desc' },
        },
      },
      orderBy: [
        { firstName: 'asc' },
        { lastName: 'asc' },
      ],
    });

    // Calculate summary for each student
    const studentSummaries = students.map(student => {
      const fees = student.studentFee;
      
      // Group fees by academic period
      const feesByPeriod = fees.reduce((acc: Record<string, any>, fee) => {
        const periodKey = fee.academicPeriodId;
        if (!acc[periodKey]) {
          acc[periodKey] = {
            academicPeriod: fee.academicPeriod,
            tuition: 0,
            scholarships: 0,
            discounts: 0,
            specialFees: 0,
            effectiveAmount: 0,
          };
        }
        
        switch (fee.feeType) {
          case 'TUITION':
            acc[periodKey].tuition = fee.amount;
            break;
          case 'SCHOLARSHIP':
            acc[periodKey].scholarships += fee.amount;
            break;
          case 'DISCOUNT':
            acc[periodKey].discounts += fee.amount;
            break;
          case 'SPECIAL_FEE':
            acc[periodKey].specialFees += fee.amount;
            break;
        }
        
        return acc;
      }, {});

      // Calculate effective amounts
      Object.values(feesByPeriod).forEach((period: any) => {
        period.effectiveAmount = Math.max(0, 
          period.tuition - period.scholarships - period.discounts + period.specialFees
        );
      });

      // Overall student summary
      const totalTuition = Object.values(feesByPeriod).reduce((sum: number, p: any) => sum + p.tuition, 0);
      const totalScholarships = Object.values(feesByPeriod).reduce((sum: number, p: any) => sum + p.scholarships, 0);
      const totalDiscounts = Object.values(feesByPeriod).reduce((sum: number, p: any) => sum + p.discounts, 0);
      const totalSpecialFees = Object.values(feesByPeriod).reduce((sum: number, p: any) => sum + p.specialFees, 0);
      const totalEffective = Object.values(feesByPeriod).reduce((sum: number, p: any) => sum + p.effectiveAmount, 0);

      return {
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          studentId: student.studentId,
          status: student.status,
          currentFeeAmount: student.feeAmount,
        },
        feesByPeriod: Object.values(feesByPeriod),
        totals: {
          tuition: totalTuition,
          scholarships: totalScholarships,
          discounts: totalDiscounts,
          specialFees: totalSpecialFees,
          effectiveAmount: totalEffective,
          savings: totalScholarships + totalDiscounts,
          savingsPercentage: totalTuition > 0 ? Math.round(((totalScholarships + totalDiscounts) / totalTuition) * 100) : 0,
        },
        metadata: {
          hasActiveFees: fees.length > 0,
          hasScholarships: totalScholarships > 0,
          hasDiscounts: totalDiscounts > 0,
          periodsWithFees: Object.keys(feesByPeriod).length,
        },
      };
    });

    // Overall statistics
    const stats = {
      totalStudents: students.length,
      studentsWithFees: studentSummaries.filter(s => s.metadata.hasActiveFees).length,
      studentsWithScholarships: studentSummaries.filter(s => s.metadata.hasScholarships).length,
      studentsWithDiscounts: studentSummaries.filter(s => s.metadata.hasDiscounts).length,
      totalTuitionAmount: studentSummaries.reduce((sum, s) => sum + s.totals.tuition, 0),
      totalScholarshipAmount: studentSummaries.reduce((sum, s) => sum + s.totals.scholarships, 0),
      totalDiscountAmount: studentSummaries.reduce((sum, s) => sum + s.totals.discounts, 0),
      totalEffectiveAmount: studentSummaries.reduce((sum, s) => sum + s.totals.effectiveAmount, 0),
      averageScholarshipPercentage: studentSummaries.length > 0 
        ? Math.round(studentSummaries.reduce((sum, s) => sum + s.totals.savingsPercentage, 0) / studentSummaries.length)
        : 0,
    };

    // Get academic periods for reference
    const academicPeriods = await prisma.academicPeriod.findMany({
      orderBy: [
        { academicYear: 'desc' },
        { term: 'asc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: {
        students: studentSummaries,
        statistics: stats,
        academicPeriods,
        filters: {
          academicPeriodId,
          feeType,
          includeInactive,
        },
      },
      message: `Fee overview for ${students.length} students`,
    });

  } catch (error: unknown) {
    console.error('Error generating fee overview:', error);
    const msg = error instanceof Error ? (error as Error).message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
