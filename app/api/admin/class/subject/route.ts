import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  createSubjectSchema,
  updateSubjectSchema,
  subjectIdSchema,
} from "@/app/validationSchema/subjectSchema";

// POST: Create a new subject
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createSubjectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const subject = await prisma.subject.create({
      data: {
        subjectName: body.subjectName,
        subjectCode: body.subjectCode,
        curriculum: body.curriculum,
      },
    });

    return NextResponse.json(subject, { status: 201 });
  } catch (error) {
    console.error("Error creating subject:", error);
    return NextResponse.json(
      { error: "Failed to create subject" },
      { status: 500 }
    );
  }
}

// GET: Fetch all subjects
export async function GET(request: NextRequest) {
  try {
    const subjects = await prisma.subject.findMany();
    return NextResponse.json(subjects, { status: 200 });
  } catch (error) {
    console.error("Error fetching subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch subjects" },
      { status: 500 }
    );
  }
}

// PUT: Update a subject
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = updateSubjectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const { id, ...data } = body;
    
    const subject = await prisma.subject.update({
      where: { id },
      data,
    });

    return NextResponse.json(subject, { status: 200 });
  } catch (error) {
    console.error("Error updating subject:", error);
    return NextResponse.json(
      { error: "Failed to update subject" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a subject
export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    
    if (!id) {
      return NextResponse.json(
        { error: "Subject ID is required" },
        { status: 400 }
      );
    }

    const validation = subjectIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    await prisma.subject.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Subject deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting subject:", error);
    return NextResponse.json(
      { error: "Failed to delete subject" },
      { status: 500 }
    );
  }
}
