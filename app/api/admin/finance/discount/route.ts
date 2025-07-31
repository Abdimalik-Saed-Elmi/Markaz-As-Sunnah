import { NextRequest, NextResponse } from 'next/server';
import { assignFeeSchema } from '@/app/validationSchema/feeSchema';
import prisma from '@/prisma/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = assignFeeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors }, { status: 400 });
    }
    const { studentId, amount, academicPeriodId, effectiveFrom, effectiveTo } = parsed.data;
    
    // Find the existing fee by studentId and effectiveFrom
    const existingFee = await prisma.studentFee.findFirst({
      where: {
        studentId: studentId,
        effectiveFrom: new Date(effectiveFrom),
      }
    });
    
    let studentFee;
    if (existingFee) {
      // Update existing record
      studentFee = await prisma.studentFee.update({
        where: { id: existingFee.id },
        data: {
          amount,
          effectiveTo: effectiveTo ? new Date(effectiveTo) : undefined,
        }
      });
    } else {
      // Create new record
      studentFee = await prisma.studentFee.create({
        data: {
          studentId,
          amount,
          academicPeriodId,
          effectiveFrom: new Date(effectiveFrom),
          effectiveTo: effectiveTo ? new Date(effectiveTo) : undefined,
        }
      });
    }

    // Update Student.feeAmount to match the assigned amount
    await prisma.student.update({
      where: { id: studentId },
      data: { feeAmount: amount },
    });

    return NextResponse.json(studentFee);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : error }, { status: 500 });
  }
}