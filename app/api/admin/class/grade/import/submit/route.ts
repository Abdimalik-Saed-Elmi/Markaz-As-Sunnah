import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { createGradeSchema } from "@/app/validationSchema/gradeSchema";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { grades } = await request.json();

    if (!Array.isArray(grades)) {
      return NextResponse.json(
        { error: "Invalid data format" },
        { status: 400 }
      );
    }

    let processed = 0;
    const errors: any[] = [];

    for (const grade of grades) {
      try {
        const result = createGradeSchema.safeParse(grade);
        if (!result.success) {
          errors.push({
            grade,
            error: result.error.errors.map(e => e.message),
          });
          continue;
        }

        // Check if grade already exists
        const existingGrade = await prisma.grade.findFirst({
          where: { gradeName: grade.gradeName },
        });

        if (existingGrade) {
          errors.push({
            grade,
            error: ["Grade with this name already exists"],
          });
          continue;
        }

        // Create new grade
        await prisma.grade.create({
          data: {
            gradeName: grade.gradeName,
          },
        });

        processed++;
      } catch (error: any) {
        errors.push({
          grade,
          error: [error.message],
        });
      }
    }

    return NextResponse.json({
      processed,
      total: grades.length,
      errors,
    });
  } catch (error) {
    console.error("Error importing grades:", error);
    return NextResponse.json(
      { error: "Error importing grades" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 