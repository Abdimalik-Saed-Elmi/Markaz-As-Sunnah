import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createLibrarySchema } from "@/app/validationSchema/librarySchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { getEffectiveBranchId } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

// POST: Create a new library book (scoped to active branch when set)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const validation = createLibrarySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    const branchId = getEffectiveBranchId(request, session as SessionWithBranch) ?? undefined;
    const library = await prisma.library.create({
      data: {
        title: body.title,
        author: body.author,
        isbn: body.isbn,
        quantity: body.quantity,
        category: body.category,
        ...(branchId && { branchId }),
      },
    });

    return NextResponse.json(library, { status: 201 });
  } catch (error) {
    console.error("Error creating library book:", error);
    return NextResponse.json(
      { error: "Failed to create library book" },
      { status: 500 }
    );
  }
}

// GET: Fetch all library books (scoped by branch when admin has selected an institution)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const branchId = getEffectiveBranchId(request, session as SessionWithBranch);
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const category = searchParams.get("category");

    const whereClause: any = { ...(branchId && { branchId }) };

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { author: { contains: search, mode: "insensitive" } },
        { isbn: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category) {
      whereClause.category = category;
    }

    const books = await prisma.library.findMany({
      where: whereClause,
      include: {
        borrowedBooks: {
          where: {
            returnedAt: null,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Add available quantity calculation
    const booksWithAvailability = books.map((book) => ({
      ...book,
      availableQuantity: book.quantity - book.borrowedBooks.length,
      borrowedQuantity: book.borrowedBooks.length,
    }));

    return NextResponse.json(booksWithAvailability, { status: 200 });
  } catch (error) {
    console.error("Error fetching library books:", error);
    return NextResponse.json(
      { error: "Failed to fetch library books" },
      { status: 500 }
    );
  }
} 