import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { teacherSchema } from "@/app/validationSchema/teacherSchema";

export async function POST(request: NextRequest) {
  try {
    const { teachers } = await request.json();

    if (!Array.isArray(teachers)) {
      return NextResponse.json(
        { error: "Invalid data format" },
        { status: 400 }
      );
    }

    console.log('Received teachers:', teachers);

    let processed = 0;
    const errors: any[] = [];

    for (const teacher of teachers) {
      try {
        // Validate the teacher data
        const validatedData = teacherSchema.parse(teacher);

        // Check if teacher with this email already exists
        const existingTeacher = await prisma.teacher.findFirst({
          where: { email: validatedData.email },
        });

        if (existingTeacher) {
          errors.push({
            email: validatedData.email,
            error: "Teacher with this email already exists",
          });
          continue;
        }

        // Create the teacher
        await prisma.teacher.create({
          data: {
            ...validatedData,
            dateOfBirth: new Date(validatedData.dateOfBirth),
            hireDate: new Date(validatedData.hireDate),
          },
        });

        processed++;
      } catch (error: any) {
        errors.push({
          email: teacher.email,
          error: error.message,
        });
      }
    }

    return NextResponse.json({
      processed,
      total: teachers.length,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error("Error importing teachers:", error);
    return NextResponse.json(
      { error: "Error importing teachers" },
      { status: 500 }
    );
  }
} 