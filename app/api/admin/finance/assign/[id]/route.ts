import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/prisma/client';
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

// Professional assignment schema for updates
const updateAssignFeeSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  amount: z.coerce.number().min(0, "Amount must be a positive number").max(1000000, "Amount too large"),
  feeType: z.enum(["TUITION", "SCHOLARSHIP", "DISCOUNT", "SPECIAL_FEE"]).default("TUITION"),
  description: z.string().optional(),
  effectiveFrom: z.string().or(z.date()),
  effectiveTo: z.string().or(z.date()).optional().nullable(),
  isActive: z.boolean().default(true),
  academicPeriodId: z.string().min(1, "Academic period is required"),
});

// GET endpoint to retrieve a specific student fee assignment (disabled - donations only)
export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const res = alwaysFeesDisabledResponse();
    return NextResponse.json(res.json, { status: res.status });
    try {
        const {id} = await params;
        
        const feeAssignment = await prisma.studentFee.findUnique({
            where: { id },
            include: {
                student: true,
                academicPeriod: true,
            }
        });
        
        if (!feeAssignment) {
            return NextResponse.json(
                { error: 'Fee assignment not found' },
                { status: 404 }
            );
        }
        
        return NextResponse.json({
            success: true,
            data: feeAssignment
        });
    } catch (error: unknown) {
        console.error('Error fetching fee assignment:', error);
        const msg = error instanceof Error ? error.message : "Failed to fetch fee assignment";
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}

// PATCH endpoint to update a specific student fee assignment (disabled - donations only)
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const res = alwaysFeesDisabledResponse();
    return NextResponse.json(res.json, { status: res.status });
    try {
        const {id} = await params;
        const body = await req.json();
        const parsed = updateAssignFeeSchema.safeParse(body);
        
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error?.errors ?? [] }, { status: 400 });
        }
        const data = parsed.success ? parsed.data : undefined;
        if (!data) return NextResponse.json({ error: "Invalid data" }, { status: 400 });
        const { studentId, amount, feeType, description, effectiveFrom, effectiveTo, isActive, academicPeriodId } = data as z.infer<typeof updateAssignFeeSchema>;
        
        // Update the specific student fee record
        const updatedFee = await prisma.studentFee.update({
            where: { id },
            data: {
                studentId,
                amount,
                feeType,
                description,
                effectiveFrom: new Date(effectiveFrom),
                effectiveTo: effectiveTo ? new Date(effectiveTo) : null,
                isActive,
                academicPeriodId,
                updatedAt: new Date(),
            },
            include: {
                student: true,
                academicPeriod: true,
            }
        });
        
        return NextResponse.json({
            success: true,
            data: updatedFee,
            message: "Fee assignment updated successfully"
        });
    } catch (error: unknown) {
        console.error('Error updating fee assignment:', error);
        const msg = error instanceof Error ? error.message : "Failed to update fee assignment";
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}

// DELETE endpoint to remove a student fee assignment (disabled - donations only)
export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const res = alwaysFeesDisabledResponse();
    return NextResponse.json(res.json, { status: res.status });
    try {
        const {id} = await params;
        
        // Get the fee record first to verify it exists
        const feeRecord = await prisma.studentFee.findUnique({
            where: { id },
            include: {
                student: true,
                academicPeriod: true,
            }
        });
        
        if (!feeRecord) {
            return NextResponse.json(
                { error: 'Fee assignment not found' },
                { status: 404 }
            );
        }
        
        // Delete the fee record
        await prisma.studentFee.delete({
            where: { id }
        });
        
        return NextResponse.json({ 
            success: true,
            message: 'Fee assignment deleted successfully' 
        });
    } catch (error: unknown) {
        console.error('Error deleting fee assignment:', error);
        const msg = error instanceof Error ? error.message : "Failed to delete fee assignment";
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}