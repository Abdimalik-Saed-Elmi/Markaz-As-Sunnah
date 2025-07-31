import { NextRequest, NextResponse } from 'next/server';
import { bulkAssignFeeSchema } from '@/app/validationSchema/feeSchema';
import prisma from '@/prisma/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bulkAssignFeeSchema.safeParse(body);
    
    if (!parsed.success) {
      const errorMessages = parsed.error.errors.map((err: any) => err.message).join(', ');
      return NextResponse.json({ error: errorMessages }, { status: 400 });
    }

    const { 
      studentIds, 
      amount, 
      feeType, 
      description, 
      effectiveFrom, 
      effectiveTo, 
      academicPeriodId 
    } = parsed.data;

    // Validate that the academic period exists
    const academicPeriod = await prisma.academicPeriod.findUnique({
      where: { id: academicPeriodId }
    });

    if (!academicPeriod) {
      return NextResponse.json({ error: 'Academic period not found' }, { status: 404 });
    }

    // Validate all students exist
    const students = await prisma.student.findMany({
      where: { id: { in: studentIds } },
      select: { id: true, firstName: true, lastName: true }
    });

    if (students.length !== studentIds.length) {
      const foundIds = students.map(s => s.id);
      const missingIds = studentIds.filter(id => !foundIds.includes(id));
      return NextResponse.json({ 
        error: `Students not found: ${missingIds.join(', ')}` 
      }, { status: 404 });
    }

    const results = [];
    const errors = [];

    // Process each student
    for (const studentId of studentIds) {
      try {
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
            effectiveTo: effectiveTo ? new Date(effectiveTo) : null,
            isActive: true,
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
        if (feeType === 'TUITION') {
          await prisma.student.update({
            where: { id: studentId },
            data: { feeAmount: amount },
          });
        }

        results.push(studentFee);

      } catch (error) {
        const student = students.find(s => s.id === studentId);
        errors.push({
          studentId,
          studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const response = {
      success: results.length > 0,
      message: `Successfully assigned fees to ${results.length} out of ${studentIds.length} students`,
      data: {
        successful: results,
        failed: errors,
        summary: {
          total: studentIds.length,
          successful: results.length,
          failed: errors.length,
          feeType,
          amount,
          academicPeriod: academicPeriod.academicYear + ' - ' + academicPeriod.term
        }
      }
    };

    const statusCode = errors.length > 0 ? (results.length > 0 ? 207 : 400) : 200;
    return NextResponse.json(response, { status: statusCode });

  } catch (error) {
    console.error('Error in bulk fee assignment:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' }, 
      { status: 500 }
    );
  }
}
