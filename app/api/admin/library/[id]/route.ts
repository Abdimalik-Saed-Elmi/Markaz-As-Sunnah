import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import {
  updateLibrarySchema,
  libraryIdSchema,
} from "@/app/validationSchema/librarySchema";

// GET: Fetch a single library book
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const idValidation = libraryIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    const book = await prisma.library.findUnique({
      where: { id },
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

    // Add available quantity calculation
    const bookWithAvailability = {
      ...book,
      availableQuantity: book.quantity - book.borrowedBooks.length,
      borrowedQuantity: book.borrowedBooks.length,
    };

    return NextResponse.json(bookWithAvailability, { status: 200 });
  } catch (error) {
    console.error("Error fetching library book:", error);
    return NextResponse.json(
      { error: "Failed to fetch library book" },
      { status: 500 }
    );
  }
}

// PATCH: Update an existing library book
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate the ID
    const idValidation = libraryIdSchema.safeParse({ id });
    if (!idValidation.success) {
      return NextResponse.json(idValidation.error.format(), { status: 400 });
    }

    // Validate the request body
    const validation = updateLibrarySchema.safeParse({ ...body, id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if book exists
    const existingBook = await prisma.library.findUnique({
      where: { id },
    });

    if (!existingBook) {
      return NextResponse.json(
        { error: "Book not found" },
        { status: 404 }
      );
    }

    // Update the book
    const updatedBook = await prisma.library.update({
      where: { id },
      data: {
        title: body.title,
        author: body.author,
        isbn: body.isbn,
        quantity: body.quantity,
        category: body.category,
      },
    });

    return NextResponse.json(updatedBook, { status: 200 });
  } catch (error) {
    console.error("Error updating library book:", error);
    return NextResponse.json(
      { error: "Failed to update library book" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a library book
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate the ID
    const validation = libraryIdSchema.safeParse({ id });
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    // Check if book exists
    const existingBook = await prisma.library.findUnique({
      where: { id },
      include: {
        borrowedBooks: {
          where: {
            returnedAt: null,
          },
        },
      },
    });

    if (!existingBook) {
      return NextResponse.json(
        { error: "Book not found" },
        { status: 404 }
      );
    }

    // Check if book is currently borrowed
    if (existingBook.borrowedBooks.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete book that is currently borrowed" },
        { status: 400 }
      );
    }

    // Delete the book
    await prisma.library.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Book deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting library book:", error);
    return NextResponse.json(
      { error: "Failed to delete library book" },
      { status: 500 }
    );
  }
} 