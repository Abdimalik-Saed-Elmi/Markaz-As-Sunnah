import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createTeacherSchema } from "@/app/validationSchema/teacherSchema";

// POST: Create a new teacher
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createTeacherSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const teacher = await prisma.teacher.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        dateOfBirth: body.dateOfBirth,
        gender: body.gender,
        address: body.address,
        hireDate: body.hireDate,
        phone: body.phone || null,
        email: body.email || null,
        employmentType: body.employmentType,
      },
    });

    return NextResponse.json(teacher, { status: 201 });
  } catch (error) {
    console.error("Error creating teacher:", error);
    return NextResponse.json(
      { error: "Failed to create teacher" },
      { status: 500 }
    );
  }
}

// GET: Fetch all teachers
export async function GET(request: NextRequest) {
  try {
    const teachers = await prisma.teacher.findMany({
      include: {
        user: true,
      },
    });

    return NextResponse.json(teachers, { status: 200 });
  } catch (error) {
    console.error("Error fetching teachers:", error);
    return NextResponse.json(
      { error: "Failed to fetch teachers" },
      { status: 500 }
    );
  }
}
