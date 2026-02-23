import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { assignFeeSchema } from '@/app/validationSchema/feeSchema';
import prisma from '@/prisma/client';
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { alwaysFeesDisabledResponse, feesDisabled200Response } from "@/lib/systemSettings";

export async function POST(req: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const body = await req.json();
    const parsed = assignFeeSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error?.errors ?? [] }, { status: 400 });
    }
    const data = parsed.success ? (parsed.data as z.infer<typeof assignFeeSchema>) : undefined;
    if (!data) return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    const { studentId, amount, feeType, description, effectiveFrom, effectiveTo, isActive, academicPeriodId } = data;

    // Validate that the academic period exists
    const academicPeriod = await prisma.academicPeriod.findUnique({
      where: { id: academicPeriodId }
    });

    if (!academicPeriod) {
      return NextResponse.json({ error: 'Academic period not found' }, { status: 404 });
    }

    // Check if student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId }
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Handle overlapping fee assignments by deactivating previous ones of the same type
    if (feeType === 'TUITION') {
      await prisma.studentFee.updateMany({
        where: {
          studentId,
          feeType,
          academicPeriodId,
          isActive: true,
          effectiveFrom: {
            lte: new Date(effectiveFrom)
          },
          OR: [
            { effectiveTo: null },
            { effectiveTo: { gte: new Date(effectiveFrom) } }
          ]
        },
        data: {
          isActive: false,
          effectiveTo: new Date(effectiveFrom)
        }
      });
    }

    // Create the new student fee assignment
    const studentFee = await prisma.studentFee.create({
      data: {
        studentId,
        amount,
        feeType,
        description,
        effectiveFrom: new Date(effectiveFrom),
        effectiveTo: effectiveTo ? new Date(effectiveTo) : undefined,
        isActive,
        academicPeriodId,
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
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
    });

    // Update Student.feeAmount only for active tuition fees
    if (feeType === 'TUITION' && isActive) {
      await prisma.student.update({
        where: { id: studentId },
        data: { feeAmount: amount },
      });
    }

    return NextResponse.json({
      success: true,
      data: studentFee,
      message: `${feeType.toLowerCase()} fee successfully assigned to student`
    });

  } catch (error: unknown) {
    console.error('Error assigning student fee:', error ?? 'Unknown error');
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session || !isAdminSession(session))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const res = feesDisabled200Response();
  return NextResponse.json({ success: true, ...res.json, summary: [], total: 0 }, { status: res.status });
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    const feeType = searchParams.get('feeType');
    const academicPeriodId = searchParams.get('academicPeriodId');
    const isActive = searchParams.get('isActive');

    // Build dynamic where clause
    const whereClause: any = {};
    
    if (studentId) whereClause.studentId = studentId;
    if (feeType) whereClause.feeType = feeType;
    if (academicPeriodId) whereClause.academicPeriodId = academicPeriodId;
    if (isActive !== null) whereClause.isActive = isActive === 'true';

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
            status: true,
          },
        },
      },
      orderBy: [
        { effectiveFrom: 'desc' },
        { createdAt: 'desc' }
      ],
    });

    // Group by student and calculate effective fees
    const groupedFees = studentFees.reduce((acc, fee) => {
      const key = fee.studentId;
      if (!acc[key]) {
        acc[key] = {
          student: fee.student,
          fees: [],
          currentTuition: null,
          totalScholarships: 0,
          totalDiscounts: 0,
          effectiveAmount: 0,
        };
      }
      
      acc[key].fees.push(fee);
      
      if (fee.feeType === 'TUITION' && fee.isActive) {
        acc[key].currentTuition = fee.amount;
      } else if (fee.feeType === 'SCHOLARSHIP' && fee.isActive) {
        acc[key].totalScholarships += fee.amount;
      } else if (fee.feeType === 'DISCOUNT' && fee.isActive) {
        acc[key].totalDiscounts += fee.amount;
      }
      
      return acc;
    }, {} as any);

    // Calculate effective amounts
    Object.values(groupedFees).forEach((group: any) => {
      const tuition = group.currentTuition || 0;
      const scholarships = group.totalScholarships;
      const discounts = group.totalDiscounts;
      group.effectiveAmount = Math.max(0, tuition - scholarships - discounts);
    });

    return NextResponse.json({
      success: true,
      data: studentFees,
      summary: Object.values(groupedFees),
      total: studentFees.length
    });

  } catch (error: unknown) {
    console.error('Error fetching student fees:', error ?? 'Unknown error');
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}