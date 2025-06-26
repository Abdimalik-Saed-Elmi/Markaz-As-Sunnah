import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "../../auth/[...nextauth]/AuthOptions";
import { AttendanceStatus } from "@prisma/client";

/**
 * GET attendance records by classroom and date
 */
export async function GET(request: NextRequest) {
  try {
    // 1. Validate session
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Please log in" },
        { status: 401 }
      );
    }

    // 2. Get query parameters
    const url = new URL(request.url);
    const classroomId = url.searchParams.get("classroomId");
    const date = url.searchParams.get("date");
    const studentId = url.searchParams.get("studentId");
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");
    const status = url.searchParams.get("status") as AttendanceStatus | null;

    // 3. Build query filters
    const filters: any = {};
    
    if (classroomId) {
      filters.classroomId = classroomId;
    }
    
    if (date) {
      filters.date = new Date(date);
    } else if (startDate && endDate) {
      filters.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }
    
    if (studentId) {
      filters.studentId = studentId;
    }
    
    if (status) {
      filters.status = status;
    }

    // 4. Query attendance records with related data
    const attendanceRecords = await prisma.attendance.findMany({
      where: filters,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
            profilePicture: true,
          },
        },
        classroom: {
          select: {
            id: true,
            className: true,
            grade: {
              select: {
                id: true,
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
      },
      orderBy: {
        date: "desc",
      },
    });

    return NextResponse.json(attendanceRecords);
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

/**
 * POST new attendance records
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Validate session
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized: Please log in" },
        { status: 401 }
      );
    }

    // 2. Validate request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    // 3. Validate body is not null
    if (!body) {
      return NextResponse.json(
        { error: "Request body is required" },
        { status: 400 }
      );
    }

    const { classroomId, date, attendance } = body;

    // 4. Validate required fields
    if (!classroomId || !date || !attendance) {
      return NextResponse.json(
        { error: "Missing required fields: classroomId, date, or attendance" },
        { status: 400 }
      );
    }

    // 5. Validate attendance array
    if (!Array.isArray(attendance)) {
      return NextResponse.json(
        { error: "Attendance must be an array" },
        { status: 400 }
      );
    }

    // 6. Validate each attendance record
    const invalidRecords = attendance.filter(
      (record) => !record.studentId || !record.status
    );
    if (invalidRecords.length > 0) {
      return NextResponse.json(
        {
          error: "Invalid attendance records",
          details: invalidRecords,
        },
        { status: 400 }
      );
    }

    // 7. Process attendance - check for existing records
    const existing = await prisma.attendance.findMany({
      where: {
        classroomId,
        date: new Date(date),
        studentId: {
          in: attendance.map((a) => a.studentId),
        },
      },
      select: {
        id: true,
        studentId: true,
        status: true,
      },
    });

    // Create sets for tracking
    const existingStudentIds = new Set(existing.map((r) => r.studentId));
    const existingMap = new Map(existing.map(r => [r.studentId, r]));
    
    // Separate records that need to be created vs updated
    const toCreate = attendance.filter((a) => !existingStudentIds.has(a.studentId));
    const toUpdate = attendance.filter((a) => {
      const existingRecord = existingMap.get(a.studentId);
      return existingRecord && existingRecord.status !== a.status;
    });

    // If no new records to create or update, return early
    if (toCreate.length === 0 && toUpdate.length === 0) {
      return NextResponse.json(
        {
          message: "No changes needed - all attendance records already exist with the same status",
          alreadyMarked: Array.from(existingStudentIds),
        },
        { status: 200 }
      );
    }

    // 8. Validate that all students exist
    if (toCreate.length > 0) {
      const studentIds = toCreate.map(record => record.studentId);
      const existingStudents = await prisma.student.findMany({
        where: {
          id: {
            in: studentIds
          }
        },
        select: {
          id: true
        }
      });

      const existingStudentSet = new Set(existingStudents.map(s => s.id));
      const missingStudents = studentIds.filter(id => !existingStudentSet.has(id));

      if (missingStudents.length > 0) {
        return NextResponse.json(
          {
            error: "Some students do not exist",
            details: missingStudents
          },
          { status: 400 }
        );
      }
    }

    // 9. Create and update records with transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create new attendance records
      const created = toCreate.length > 0 
        ? await Promise.all(
            toCreate.map((record) =>
              tx.attendance.create({
                data: {
                  date: new Date(date),
                  status: record.status,
                  reason: record.reason || null,
                  notes: record.notes || null,
                  timeIn: record.timeIn ? new Date(record.timeIn) : null,
                  student: { connect: { id: record.studentId } },
                  classroom: { connect: { id: classroomId } },
                  assignedBy: { connect: { id: session.user.id } },
                },
              })
            )
          )
        : [];

      // Update existing attendance records with changes
      const updated = toUpdate.length > 0
        ? await Promise.all(
            toUpdate.map(async (record) => {
              const existingRecord = existingMap.get(record.studentId);
              const updatedRecord = await tx.attendance.update({
                where: { id: existingRecord!.id },
                data: {
                  status: record.status,
                  reason: record.reason !== undefined ? record.reason : undefined,
                  notes: record.notes !== undefined ? record.notes : undefined,
                  timeIn: record.timeIn ? new Date(record.timeIn) : undefined,
                  lastModifiedBy: { connect: { id: session.user.id } },
                },
              });
              
              // Create log entry for status change
              await tx.attendanceLog.create({
                data: {
                  previousStatus: existingRecord!.status,
                  newStatus: record.status,
                  reason: record.reason || null,
                  modifiedBy: { connect: { id: session.user.id } },
                  attendance: { connect: { id: existingRecord!.id } }
                },
              });
              
              return updatedRecord;
            })
          )
        : [];

      return { created, updated };
    });

    return NextResponse.json(
      {
        message: "Attendance records processed successfully",
        created: result.created,
        updated: result.updated,
        unchanged: Array.from(existingStudentIds).filter(id => 
          !toUpdate.some(rec => rec.studentId === id)
        ),
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Server error:", error.stack);
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}