import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateStudentSchema,
  studentIdSchema,
} from "@/app/validationSchema/studentSchema";

// Function to generate a unique Student ID
async function generateStudentId(admissionYear: string) {
  // Count existing students to get the next available number
  const count = await prisma.student.count();

  // Format student number as a 4-digit string (e.g., 0001, 0023)
  const studentNumber = String(count + 1).padStart(4, "0");

  return `STD-${admissionYear}-${studentNumber}`;
}

// PATCH: Update an existing student
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the body with the update schema
    const validation = updateStudentSchema.safeParse({ ...body, id });

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }
    const studentId = await generateStudentId(body.admissionDate.slice(2, 4));


    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Update the student
    const updatedStudent = await prisma.student.update({
      where: { id },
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
        studentId,
      },
    });

    return NextResponse.json(updatedStudent, { status: 200 });
  } catch (error) {
    console.error("Error updating student:", error);
    return NextResponse.json(
      { error: "Failed to update student" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a student
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the id
    const validation = studentIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if student exists and include all related entities
    const existingStudent = await prisma.student.findUnique({
      where: { id },
      include: { 
        studentClassroom: true,
        attendances: true,
        examResults: true,
        borrowedBooks: true,
        fees: true,
        studentFee: true,
        Invoice: true,
        user: true
      }
    });

    if (!existingStudent) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Check associations and compile them
    const associations = {
      classrooms: existingStudent.studentClassroom.length,
      attendance: existingStudent.attendances.length,
      examResults: existingStudent.examResults.length,
      borrowedBooks: existingStudent.borrowedBooks.filter(book => !book.returnedAt).length,
      fees: existingStudent.fees.length,
      invoices: existingStudent.Invoice.length
    };
    
    const hasAssociations = Object.values(associations).some(count => count > 0);
    
    if (hasAssociations) {
      return NextResponse.json({ 
        error: "Cannot delete student that has associated records", 
        associations,
        details: {
          classrooms: existingStudent.studentClassroom.length > 0 ? 
            `Enrolled in ${existingStudent.studentClassroom.length} classroom(s)` : null,
          attendance: existingStudent.attendances.length > 0 ? 
            `Has ${existingStudent.attendances.length} attendance record(s)` : null,
          examResults: existingStudent.examResults.length > 0 ? 
            `Has ${existingStudent.examResults.length} exam result(s)` : null,
          borrowedBooks: existingStudent.borrowedBooks.filter(book => !book.returnedAt).length > 0 ? 
            `Has ${existingStudent.borrowedBooks.filter(book => !book.returnedAt).length} unreturned book(s)` : null,
          fees: existingStudent.fees.length > 0 ? 
            `Has ${existingStudent.fees.length} fee record(s)` : null,
          invoices: existingStudent.Invoice.length > 0 ? 
            `Has ${existingStudent.Invoice.length} invoice(s)` : null
        }
      }, { status: 409 }); // 409 Conflict
    }

    // Delete associated user account if it exists
    if (existingStudent.user) {
      await prisma.user.delete({
        where: { id: existingStudent.user.id }
      });
    }

    // Delete the student if no associations exist
    await prisma.student.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Student deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting student:", error);
    return NextResponse.json(
      { error: "Failed to delete student" },
      { status: 500 }
    );
  }
}
