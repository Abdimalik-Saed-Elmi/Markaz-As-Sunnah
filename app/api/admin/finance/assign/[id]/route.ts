import { NextRequest, NextResponse } from 'next/server';
import { assignFeeSchema } from '@/app/validationSchema/feeSchema';
import prisma from '@/prisma/client';

// PATCH endpoint to update a specific student fee assignment
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const {id} = await params;
        const body = await req.json();
        const parsed = assignFeeSchema.safeParse(body);
        
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors }, { status: 400 });
        }
        
        const { studentId, amount, term, effectiveFrom, effectiveTo } = parsed.data;
        
        // Update the specific student fee record
        const updatedFee = await prisma.studentFee.update({
            where: { id },
            data: {
                amount,
                term,
                effectiveFrom: new Date(effectiveFrom),
                effectiveTo: effectiveTo ? new Date(effectiveTo) : null
            }
        });
        
        // Update Student.feeAmount to match the updated amount
        await prisma.student.update({
            where: { id: studentId },
            data: { feeAmount: amount },
        });
        
        return NextResponse.json(updatedFee);
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : error },
            { status: 500 }
        );
    }
}

// DELETE endpoint to remove a student fee assignment
export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const {id} = await params;
        
        // Get the fee record first to know the student ID
        const feeRecord = await prisma.studentFee.findUnique({
            where: { id }
        });
        
        if (!feeRecord) {
            return NextResponse.json(
                { error: 'Fee record not found' },
                { status: 404 }
            );
        }
        
        // Delete the fee record
        await prisma.studentFee.delete({
            where: { id }
        });
        
        // Find if student has other fee records to determine new feeAmount
        const latestFee = await prisma.studentFee.findFirst({
            where: { 
                studentId: feeRecord.studentId,
                effectiveTo: {
                    gte: new Date()
                }
            },
            orderBy: { effectiveFrom: 'desc' }
        });
        
        // Update student's fee amount to the latest active fee or 0 if none exists
        await prisma.student.update({
            where: { id: feeRecord.studentId },
            data: { feeAmount: latestFee ? latestFee.amount : 0 }
        });
        
        return NextResponse.json({ message: 'Fee record deleted successfully' });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : error },
            { status: 500 }
        );
    }
}