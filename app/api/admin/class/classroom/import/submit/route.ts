import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { classrooms } = body;

    if (!Array.isArray(classrooms)) {
      return NextResponse.json(
        { error: "Invalid data format" },
        { status: 400 }
      );
    }

    let processed = 0;
    const errors: any[] = [];

    // Get all grades from the database
    const grades = await prisma.grade.findMany();
    console.log("Available grades:", grades);

    for (const classroom of classrooms) {
      try {
        console.log("Processing classroom:", classroom);

        // Basic validation
        if (
          !classroom.className ||
          !classroom.gradeId ||
          !classroom.academicPeriodId
        ) {
          errors.push({
            classroom: classroom.className || "Unknown",
            errors: ["Missing required fields"],
          });
          continue;
        }

        // Check if classroom already exists
        const existingClassroom = await prisma.classroom.findFirst({
          where: {
            className: classroom.className,
            gradeId: classroom.gradeId,
            academicPeriodId: classroom.academicPeriodId,
          },
        });

        if (existingClassroom) {
          console.log("Classroom already exists:", existingClassroom);
          errors.push({
            classroom: classroom.className,
            errors: ["Classroom already exists"],
          });
          continue;
        }

        // Create the classroom
        const newClassroom = await prisma.classroom.create({
          data: {
            className: classroom.className,
            gradeId: classroom.gradeId,
            academicPeriodId: classroom.academicPeriodId,
          },
        });

        console.log("Created classroom:", newClassroom);
        processed++;
      } catch (error: any) {
        console.error("Error processing classroom:", error);
        errors.push({
          classroom: classroom.className || "Unknown",
          errors: [error.message],
        });
      }
    }

    return NextResponse.json({
      processed,
      total: classrooms.length,
      errors,
    });
  } catch (error: any) {
    console.error("Error importing classrooms:", error);
    return NextResponse.json(
      { error: "Error importing classrooms" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}