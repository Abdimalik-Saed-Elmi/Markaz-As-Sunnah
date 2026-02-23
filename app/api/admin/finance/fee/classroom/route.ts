import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

// GET: Fetch fees grouped by classroom (disabled - donations only)
export async function GET(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const { searchParams } = new URL(request.url);
    const gradeId = searchParams.get("gradeId");
    const academicPeriodId = searchParams.get("academicPeriodId");
    const status = searchParams.get("status");
    
    // Build where clause for classrooms
    const classroomWhereClause: any = {};
    if (gradeId) classroomWhereClause.gradeId = gradeId;
    if (academicPeriodId) classroomWhereClause.academicPeriodId = academicPeriodId;
    
    // First, get all classrooms matching filters
    const classrooms = await prisma.classroom.findMany({
      where: classroomWhereClause,
      include: {
        grade: true,
        AcademicPeriod: true,
        StudentClassroom: {
          include: {
            student: true
          }
        }
      }
    });
    
    // Get all student IDs from these classrooms
    const studentIds: string[] = classrooms.flatMap(classroom => 
      classroom.StudentClassroom.map(sc => sc.studentId)
    );
    
    // Build where clause for fees
    const feeWhereClause: any = {
      studentId: { in: studentIds }
    };
    if (status && status !== "ALL") feeWhereClause.status = status;
    
    // Get fees for these students
    const fees = await prisma.fee.findMany({
      where: feeWhereClause,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
            studentClassroom: {
              include: {
                classroom: {
                  include: {
                    grade: true
                  }
                }
              }
            }
          }
        },
        category: true,
        academicPeriod: true
      },
      orderBy: {
        dueDate: 'desc'
      }
    });
    
    // Group fees by classroom
    const classroomFees = classrooms.map(classroom => {
      const classroomStudentIds = classroom.StudentClassroom.map(sc => sc.studentId);
      const classroomFees = fees.filter(fee => classroomStudentIds.includes(fee.studentId));
      
      // Calculate statistics
      const totalFees = classroomFees.reduce((sum, fee) => sum + fee.amount, 0);
      const paidFees = classroomFees
        .filter(fee => fee.status === "PAID")
        .reduce((sum, fee) => sum + fee.amount, 0);
      const partialFees = classroomFees
        .filter(fee => fee.status === "PARTIAL")
        .reduce((sum, fee) => sum + fee.amount, 0);
      const unpaidFees = classroomFees
        .filter(fee => fee.status === "UNPAID")
        .reduce((sum, fee) => sum + fee.amount, 0);
        
      return {
        id: classroom.id,
        className: classroom.className,
        grade: classroom.grade,
        academicPeriod: classroom.AcademicPeriod,
        studentCount: classroom.StudentClassroom.length,
        fees: classroomFees,
        statistics: {
          totalFees,
          paidFees,
          partialFees,
          unpaidFees,
          collectionRate: totalFees > 0 ? ((paidFees + partialFees) / totalFees) * 100 : 0
        }
      };
    });
    
    return NextResponse.json(classroomFees, { status: 200 });
  } catch (error) {
    console.error("Error fetching classroom fees:", error);
    return NextResponse.json(
      { error: "Failed to fetch classroom fees" },
      { status: 500 }
    );
  }
}
