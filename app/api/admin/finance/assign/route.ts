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
    const { studentId, amount, term, effectiveFrom, effectiveTo } = parsed.data;
    const studentFee = await prisma.studentFee.upsert({
      where: {
        studentId_term_effectiveFrom: {
          studentId,
          term,
          effectiveFrom: new Date(effectiveFrom),
        },
      },
      update: {
        amount,
        effectiveTo: effectiveTo ? new Date(effectiveTo) : undefined,
      },
      create: {
        studentId,
        amount,
        term,
        effectiveFrom: new Date(effectiveFrom),
        effectiveTo: effectiveTo ? new Date(effectiveTo) : undefined,
      },
    });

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

export async function GET() {
  try {
    const studentFees = await prisma.studentFee.findMany({
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { effectiveFrom: 'desc' },
    });

    return NextResponse.json(studentFees);
  } catch (error) {
    console.log('Error fetching student fees:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : error }, { status: 500 });
  }
}