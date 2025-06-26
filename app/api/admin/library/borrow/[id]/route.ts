import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { returnBookSchema, borrowedBookIdSchema } from "@/app/validationSchema/librarySchema";

// GET: Fetch a single borrowed book record
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const idValidation = borrowedBookIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    const borrowedBook = await prisma.borrowedBook.findUnique({
      where: { id },
      include: {
        book: true,
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
            email: true,
          },
        },
      },
    });

    if (!borrowedBook) {
      return NextResponse.json(
        { error: "Borrowing record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(borrowedBook, { status: 200 });
  } catch (error) {
    console.error("Error fetching borrowed book:", error);
    return NextResponse.json(
      { error: "Failed to fetch borrowed book" },
      { status: 500 }
    );
  }
}

// PATCH: Return a borrowed book
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the ID
    const idValidation = borrowedBookIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    // Validate the request body
    const validation = returnBookSchema.safeParse({ ...body, id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if borrowed book record exists
    const existingBorrow = await prisma.borrowedBook.findUnique({
      where: { id },
    });

    if (!existingBorrow) {
      return NextResponse.json(
        { error: "Borrowing record not found" },
        { status: 404 }
      );
    }

    // Check if book is already returned
    if (existingBorrow.returnedAt) {
      return NextResponse.json(
        { error: "Book is already returned" },
        { status: 400 }
      );
    }

    // Update the borrowing record with return date
    const updatedBorrow = await prisma.borrowedBook.update({
      where: { id },
      data: {
        returnedAt: new Date(body.returnedAt),
      },
      include: {
        book: true,
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(updatedBorrow, { status: 200 });
  } catch (error) {
    console.error("Error returning book:", error);
    return NextResponse.json(
      { error: "Failed to return book" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a borrowing record (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const validation = borrowedBookIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if borrowed book record exists
    const existingBorrow = await prisma.borrowedBook.findUnique({
      where: { id },
    });

    if (!existingBorrow) {
      return NextResponse.json(
        { error: "Borrowing record not found" },
        { status: 404 }
      );
    }

    // Delete the borrowing record
    await prisma.borrowedBook.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Borrowing record deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting borrowing record:", error);
    return NextResponse.json(
      { error: "Failed to delete borrowing record" },
      { status: 500 }
    );
  }
} 