import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { AssignClassroomSubjectsSchema } from "@/app/validationSchema/AssignClassroomSubjectsSchema";


// POST: Create a new classroom subject
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = AssignClassroomSubjectsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const { classroomId, assignments } = body;

    // Check if any of the assignments already exist
    const existingAssignments = await prisma.classroomSubject.findMany({
      where: {
        classroomId,
        OR: assignments.map((assignment: any) => ({
          subjectId: assignment.subjectId,
        })),
      },
    });

    if (existingAssignments.length > 0) {
      return NextResponse.json(
        {
          error: "Some subjects are already assigned to this classroom",
          existingAssignments,
        },
        { status: 400 }
      );
    }

    // Create all assignments in a single transaction
    const createdAssignments = await prisma.$transaction(
      assignments.map((assignment: any) =>
        prisma.classroomSubject.create({
          data: {
            classroomId,
            subjectId: assignment.subjectId,
            teacherId: assignment.teacherId,
            schedule: assignment.schedule,
          },
        })
      )
    );

    return NextResponse.json(createdAssignments, { status: 201 });
  } catch (error) {
    console.error("Error creating classroom subjects:", error);
    return NextResponse.json(
      { error: "Failed to create classroom subjects" },
      { status: 500 }
    );
  }
}

// GET: Fetch all classroom subjects
export async function GET(request: NextRequest) {
  try {
    const classroomSubjects = await prisma.classroomSubject.findMany({
      include:{
        classroom: true,
        subject: true,
        teacher: true,
      }
    });

    return NextResponse.json(classroomSubjects, { status: 200 });
  } catch (error) {
    console.error("Error fetching classroom subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch classroom subjects" },
      { status: 500 }
    );
  }
}
