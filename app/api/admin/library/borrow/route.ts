import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createBorrowedBookSchema } from "@/app/validationSchema/librarySchema";

// POST: Borrow a book
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createBorrowedBookSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if book exists and has available copies
    const book = await prisma.library.findUnique({
      where: { id: body.libraryId },
      include: {
        borrowedBooks: {
          where: {
            returnedAt: null,
          },
        },
      },
    });

    if (!book) {
      return NextResponse.json(
        { error: "Book not found" },
        { status: 404 }
      );
    }

    const availableQuantity = book.quantity - book.borrowedBooks.length;
    if (availableQuantity <= 0) {
      return NextResponse.json(
        { error: "No copies available for borrowing" },
        { status: 400 }
      );
    }

    // Check if student exists
    const student = await prisma.student.findUnique({
      where: { id: body.studentId },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }

    // Check if student already has this book borrowed
    const existingBorrow = await prisma.borrowedBook.findFirst({
      where: {
        libraryId: body.libraryId,
        studentId: body.studentId,
        returnedAt: null,
      },
    });

    if (existingBorrow) {
      return NextResponse.json(
        { error: "Student already has this book borrowed" },
        { status: 400 }
      );
    }

    // Create the borrowing record
    const borrowedBook = await prisma.borrowedBook.create({
      data: {
        libraryId: body.libraryId,
        studentId: body.studentId,
        borrowedAt: new Date(body.borrowedAt),
        dueDate: new Date(body.dueDate),
      },
      include: {
        book: true,
        student: true,
      },
    });

    return NextResponse.json(borrowedBook, { status: 201 });
  } catch (error) {
    console.error("Error borrowing book:", error);
    return NextResponse.json(
      { error: "Failed to borrow book" },
      { status: 500 }
    );
  }
}

// GET: Get all borrowed books
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // "active", "overdue", "returned"
    const studentId = searchParams.get("studentId");
    const bookId = searchParams.get("bookId");

    const whereClause: any = {};

    if (status === "active") {
      whereClause.returnedAt = null;
    } else if (status === "overdue") {
      whereClause.returnedAt = null;
      whereClause.dueDate = {
        lt: new Date(),
      };
    } else if (status === "returned") {
      whereClause.returnedAt = {
        not: null,
      };
    }

    if (studentId) {
      whereClause.studentId = studentId;
    }

    if (bookId) {
      whereClause.libraryId = bookId;
    }

    const borrowedBooks = await prisma.borrowedBook.findMany({
      where: whereClause,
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
      orderBy: {
        borrowedAt: "desc",
      },
    });

    return NextResponse.json(borrowedBooks, { status: 200 });
  } catch (error) {
    console.error("Error fetching borrowed books:", error);
    return NextResponse.json(
      { error: "Failed to fetch borrowed books" },
      { status: 500 }
    );
  }
} 