import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import prisma from "@/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const grade = searchParams.get("grade");
    const status = searchParams.get("status");
    const dateRange = searchParams.get("dateRange");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    // Build where conditions for students
    const studentWhere: any = {};
    if (search) {
      studentWhere.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { studentId: { contains: search, mode: "insensitive" } },
      ];
    }

    // Get students with their basic info and fee assignments
    const students = await prisma.student.findMany({
      where: studentWhere,
      include: {
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true,
              },
            },
          },
        },
        fees: {
          include: {
            category: true,
            academicPeriod: true,
          },
        },
        Invoice: {
          include: {
            fees: true,
          },
        },
      },
      skip,
      take: limit,
    });

    // Build date filter for payments
    let dateFilter: any = {};
    if (dateRange) {
      const now = new Date();
      switch (dateRange) {
        case "this_month":
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth(), 1),
            lte: new Date(now.getFullYear(), now.getMonth() + 1, 0),
          };
          break;
        case "last_month":
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
            lte: new Date(now.getFullYear(), now.getMonth(), 0),
          };
          break;
        case "this_semester":
          // Assuming semester is 6 months
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth() - 6, 1),
            lte: now,
          };
          break;
      }
    }

    // Process fee collection data for each student
    const feeCollectionData = await Promise.all(
      students.map(async (student) => {
        // Get student's current classroom and grade
        const currentClassroom = student.studentClassroom.find(
          (sc: any) => sc.classroom.status === "ACTIVE"
        );
        const studentGrade = currentClassroom?.classroom.grade.gradeName || "Unknown";

        // Filter by grade if specified
        if (grade && grade !== "all" && studentGrade !== grade) {
          return null;
        }

        // Calculate fee totals
        let totalFeeAmount = 0;
        let paidAmount = 0;
        let outstandingAmount = 0;
        const paymentHistory: any[] = [];
        const feeAssignments: any[] = [];

        // Process each fee
        student.fees.forEach((fee: any) => {
          const feeAmount = fee.amount || 0;
          totalFeeAmount += feeAmount;

          // Check if fee is paid
          if (fee.status === "PAID" && fee.paidDate) {
            paidAmount += feeAmount;
            paymentHistory.push({
              id: fee.id,
              amount: feeAmount,
              paymentDate: fee.paidDate,
              paymentMethod: fee.paymentMethod || "Unknown",
              referenceNumber: fee.referenceId,
              status: "COMPLETED",
              description: fee.description,
            });
          }

          feeAssignments.push({
            id: fee.id,
            feeType: fee.category.name,
            amount: feeAmount,
            dueDate: fee.dueDate,
            status: fee.status,
            frequency: fee.installments || "FULL",
          });
        });

        outstandingAmount = totalFeeAmount - paidAmount;
        const paymentPercentage = totalFeeAmount > 0 ? (paidAmount / totalFeeAmount) * 100 : 0;

        // Determine payment status
        let paymentStatus: "PAID" | "PARTIAL" | "UNPAID" | "OVERDUE" = "UNPAID";
        if (paymentPercentage >= 100) {
          paymentStatus = "PAID";
        } else if (paymentPercentage > 0) {
          paymentStatus = "PARTIAL";
        } else {
          // Check if any fees are overdue
          const hasOverdueFees = feeAssignments.some(
            (assignment) => 
              assignment.status === "ACTIVE" && 
              new Date(assignment.dueDate) < new Date()
          );
          if (hasOverdueFees) {
            paymentStatus = "OVERDUE";
          }
        }

        // Filter by status if specified
        if (status && status !== "all" && paymentStatus !== status) {
          return null;
        }

        // Get last payment date
        const lastPayment = paymentHistory
          .filter((payment) => payment.status === "COMPLETED")
          .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())[0];

        return {
          id: student.id,
          studentId: student.studentId,
          studentName: `${student.firstName} ${student.lastName}`,
          studentEmail: student.email,
          grade: studentGrade,
          totalFeeAmount,
          paidAmount,
          outstandingAmount,
          paymentPercentage: Math.round(paymentPercentage * 100) / 100,
          lastPaymentDate: lastPayment?.paymentDate || null,
          paymentStatus,
          paymentHistory: paymentHistory.sort((a, b) => 
            new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
          ),
          feeAssignments,
        };
      })
    );

    // Filter out null values and get total count
    const filteredData = feeCollectionData.filter(Boolean);
    const totalCount = await prisma.student.count({ where: studentWhere });

    return NextResponse.json({
      data: filteredData,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching fee collection data:", error);
    return NextResponse.json(
      { error: "Failed to fetch fee collection data" },
      { status: 500 }
    );
  }
} 