import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createClassroomSchema,
  classroomIdSchema,
} from "@/app/validationSchema/classroomSchema";

// POST: Create a new classroom
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createClassroomSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Create the classroom with academic period if provided
    const classroom = await prisma.classroom.create({
      data: {
        className: body.className,
        gradeId: body.gradeId,
        academicPeriodId: body.academicPeriodId ,
      },
    });

    return NextResponse.json(classroom, { status: 201 });
  } catch (error) {
    console.error("Error creating classroom:", error);
    return NextResponse.json(
      { error: "Failed to create classroom" },
      { status: 500 }
    );
  }
}

// GET: Fetch all classrooms
export async function GET(request: NextRequest) {
  try {
    // Extract filter parameters from the URL
    const searchParams = request.nextUrl.searchParams;
    const gradeId = searchParams.get('gradeId');
    const academicPeriodId = searchParams.get('academicPeriodId');

    // Build the query based on filters
    const whereClause: any = {};
    
    if (gradeId) {
      whereClause.gradeId = gradeId;
    }
    
    if (academicPeriodId) {
      whereClause.academicPeriodId = academicPeriodId;
    }

    const classrooms = await prisma.classroom.findMany({
      where: whereClause,
      include: {
        grade: true,
        AcademicPeriod: true, // Include the academic period data
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    // Fetch student counts separately for each classroom
    const classroomsWithStudentCount = await Promise.all(
      classrooms.map(async (classroom) => {
        const studentCount = await prisma.studentClassroom.count({
          where: { classroomId: classroom.id }
        });
        
        return {
          ...classroom,
          _count: {
            students: studentCount
          }
        };
      })
    );

    return NextResponse.json(classroomsWithStudentCount, { status: 200 });
  } catch (error) {
    console.error("Error fetching classrooms:", error);
    return NextResponse.json(
      { error: "Failed to fetch classrooms" },
      { status: 500 }
    );
  }
}