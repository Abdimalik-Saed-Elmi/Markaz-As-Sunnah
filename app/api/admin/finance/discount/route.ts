import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { assignFeeSchema } from '@/app/validationSchema/feeSchema';
import prisma from '@/prisma/client';
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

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
    const { studentId, amount, academicPeriodId, effectiveFrom, effectiveTo } = data;
    
    // Find the existing fee by studentId and effectiveFrom
    const existingFee = await prisma.studentFee.findFirst({
      where: {
        studentId: studentId,
        effectiveFrom: new Date(effectiveFrom),
      }
    });
    
    let studentFee;
    if (existingFee) {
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
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}