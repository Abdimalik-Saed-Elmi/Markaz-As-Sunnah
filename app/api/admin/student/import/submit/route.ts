// app/api/students/import/route.ts

import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { createStudentSchema } from "@/app/validationSchema/studentSchema";

const prisma = new PrismaClient();
// Function to generate a unique Student ID
async function generateStudentId(admissionYear: string) {
  // Count existing students to get the next available number
  const count = await prisma.student.count();

  // Format student number as a 4-digit string (e.g., 0001, 0023)
  const studentNumber = String(count + 1).padStart(4, "0");

  return `STD-${admissionYear}-${studentNumber}`;
}
export async function POST(request: NextRequest) {
  try {
    const { students } = await request.json();
    console.log("Received students data:", students);

    if (!Array.isArray(students)) {
      console.error("Invalid data format received:", students);
      return NextResponse.json(
        { error: "Invalid data format" },
        { status: 400 }
      );
    }

    let processed = 0;
    const errors: any[] = [];

    for (const student of students) {
      try {
        console.log("Processing student:", student);
        const result = createStudentSchema.safeParse(student);
        if (!result.success) {
          console.log("Validation failed for student:", student, "Errors:", result.error.errors);
          errors.push({
            student,
            error: result.error.errors.map(e => e.message),
          });
          continue;
        }

        // Check if student already exists
        const existingStudent = await prisma.student.findFirst({
          where: { email: student.email },
        });

        if (existingStudent) {
          console.log("Student already exists:", student.email);
          errors.push({
            student,
            error: ["Student with this email already exists"],
          });
          continue;
        }

        const admissionYear = student.admissionDate.slice(2, 4);
        const studentNumber = String(processed + 1).padStart(4, "0");
        const studentId = `STD-${admissionYear}-${studentNumber}`;
        // Create new student
        console.log("Creating new student:", student);
        const studentData = {
          firstName: student.firstName,
          lastName: student.lastName,
          dateOfBirth: new Date(student.dateOfBirth),
          gender: student.gender,
          address: student.address,
          phone: student.phone || "",
          email: student.email || "",
          admissionDate: new Date(student.admissionDate),
          studentId: studentId, // Generate a unique student ID
        };

        console.log("Student data to create:", studentData);
        const createdStudent = await prisma.student.create({
          data: studentData,
        });
        console.log("Successfully created student:", createdStudent);

        processed++;
      } catch (error: any) {
        console.error("Error processing student:", student, "Error:", error);
        errors.push({
          student,
          error: [error.message],
        });
      }
    }

    console.log("Import completed. Processed:", processed, "Total:", students.length, "Errors:", errors);
    return NextResponse.json({
      processed,
      total: students.length,
      errors,
    });
  } catch (error) {
    console.error("Error importing students:", error);
    return NextResponse.json(
      { error: "Error importing students" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
