import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "../../../auth/[...nextauth]/AuthOptions";

export async function POST(request: NextRequest) {
  try {
    // Validate session
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Please log in" },
        { status: 401 }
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

    const { attendanceId } = body;
    if (!attendanceId) {
      return NextResponse.json(
        { error: "Attendance ID is required" },
        { status: 400 }
      );
    }

    // Check if the attendance record exists
    const attendance = await prisma.attendance.findUnique({
      where: { id: attendanceId },
      select: { id: true, status: true }
    });

    if (!attendance) {
      return NextResponse.json(
        { error: "Attendance record not found" },
        { status: 404 }
      );
    }

    // Create a test log entry
    const log = await prisma.attendanceLog.create({
      data: {
        previousStatus: attendance.status,
        newStatus: attendance.status, // Just use the same status for the test
        reason: "Test log entry",
        modifiedBy: { connect: { id: session.user.id } },
        attendance: { connect: { id: attendanceId } }
      },
      include: {
        modifiedBy: {
          select: {
            id: true,
            email: true
          }
        },
        attendance: {
          select: {
            id: true,
            status: true,
            student: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    return NextResponse.json({
      message: "Test log entry created successfully",
      log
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
