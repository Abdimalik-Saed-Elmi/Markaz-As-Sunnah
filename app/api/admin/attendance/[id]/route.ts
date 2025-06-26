import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "../../../auth/[...nextauth]/AuthOptions";
import { AttendanceStatus } from "@prisma/client";

// GET a specific attendance record by ID
export async function GET(
 request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Validate session
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Please log in" },
        { status: 401 }
      );
    }

    const {id} = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Attendance ID is required" },
        { status: 400 }
      );
    }

    // Get attendance record with student details
    const attendance = await prisma.attendance.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
          },
        },
        classroom: {
          select: {
            id: true,
            className: true,
            grade: {
              select: {
                gradeName: true,
              },
            },
          },
        },
        assignedBy: {
          select: {
            id: true,
            email: true,
          },
        },
        lastModifiedBy: {
          select: {
            id: true,
            email: true,
          },
        },
        modificationLog: {
          include: {
            modifiedBy: {
              select: {
                id: true,
                email: true,
              },
            },
          },
          orderBy: {
            timestamp: 'desc',
          },
        },
      },
    });

    if (!attendance) {
      return NextResponse.json(
        { error: "Attendance record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(attendance);
  } catch (error: any) {
    console.error("Server error:", error.stack);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// PATCH to update attendance record
export async function PATCH(
 request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Validate session
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Please log in" },
        { status: 401 }
      );
    }

    const {id} = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Attendance ID is required" },
        { status: 400 }
      );
    }

    // Get existing attendance record
    const existingAttendance = await prisma.attendance.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
      },
    });

    if (!existingAttendance) {
      return NextResponse.json(
        { error: "Attendance record not found" },
        { status: 404 }
      );
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const { status, reason, notes, timeIn } = body;

    // Validate status is a valid AttendanceStatus
    if (status && !Object.values(AttendanceStatus).includes(status)) {
      return NextResponse.json(
        { error: "Invalid attendance status" },
        { status: 400 }
      );
    }

    // Create update data object
    const updateData: any = {};
    if (status) updateData.status = status;
    if (reason !== undefined) updateData.reason = reason;
    if (notes !== undefined) updateData.notes = notes;
    if (timeIn !== undefined) updateData.timeIn = timeIn ? new Date(timeIn) : null;
    
    // Mark who modified the record
    updateData.modifiedById = session.user.id;

    // Use a transaction to update attendance and create log entry
    const result = await prisma.$transaction(async (tx) => {
      // Update attendance record
      const updated = await tx.attendance.update({
        where: { id },
        data: updateData,
        include: {
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              studentId: true,
            },
          },
        },
      });

      // Create log entry if status changed
      if (status && status !== existingAttendance.status) {
        await tx.attendanceLog.create({
          data: {
            previousStatus: existingAttendance.status,
            newStatus: status,
            reason: reason || null,
            modifiedBy: { connect: { id: session.user.id } },
            attendance: { connect: { id: id } }
          },
        });
      }

      return updated;
    });

    return NextResponse.json({
      message: "Attendance record updated successfully",
      attendance: result,
    });
  } catch (error: any) {
    console.error("Server error:", error.stack);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// DELETE attendance record
export async function DELETE(
 request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Validate session
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Please log in" },
        { status: 401 }
      );
    }

    const {id} = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Attendance ID is required" },
        { status: 400 }
      );
    }

    // Check if attendance record exists
    const attendance = await prisma.attendance.findUnique({
      where: { id },
    });

    if (!attendance) {
      return NextResponse.json(
        { error: "Attendance record not found" },
        { status: 404 }
      );
    }

    // Delete attendance record (will cascade delete the logs)
    await prisma.attendance.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Attendance record deleted successfully",
    });
  } catch (error: any) {
    console.error("Server error:", error.stack);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
