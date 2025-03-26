import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createStudentSchema } from "@/app/validationSchema/studentSchema";

// POST: Create a new student
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createStudentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const student = await prisma.student.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        dateOfBirth: body.dateOfBirth,
        gender: body.gender,
        address: body.address,
        admissionDate: body.admissionDate,
        phone: body.phone || null,
        email: body.email || null,
        parentId: body.parentId || null,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error("Error creating student:", error);
    return NextResponse.json(
      { error: "Failed to create student" },
      { status: 500 }
    );
  }
}

// GET: Fetch all students
export async function GET(request: NextRequest) {
  try {
    const students = await prisma.student.findMany({
      include: {
        parent: true,
        user: true,
      },
    });

    return NextResponse.json(students, { status: 200 });
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}
