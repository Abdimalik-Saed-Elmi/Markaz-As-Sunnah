import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getBranchIdFromSession, requireBranchIdForRole, requireExpenseDelegate, apiJson, EXPENSE_NOT_DELETED, mongoNullOrUnset } from "@/lib/apiHelpers";
import { z } from "zod";
import { startOfDay, endOfDay } from "date-fns";

const expenseCategoryEnum = z.enum([
  "UTILITIES", "RENT", "SALARIES", "SUPPLIES", "MAINTENANCE", "TRANSPORT", "ADMIN", "OTHER",
]);
const paymentMethodEnum = z.enum(["CASH", "BANK", "MOBILE_MONEY", "CHEQUE", "OTHER"]);

const createExpenseSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  title: z.string().min(1, "Title is required"),
  category: expenseCategoryEnum,
  description: z.string().optional(),
  vendorPayee: z.string().optional(),
  paymentMethod: paymentMethodEnum.optional(),
  expenseDate: z.string().or(z.date()).optional(),
});

// GET: List expenses (ADMIN/FINANCIER only, branch-scoped)
export async function GET(request: NextRequest) {
  try {
    const unavailable = requireExpenseDelegate(prisma);
    if (unavailable) return unavailable;
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if (!isFinanceAllowed(session)) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }
    const forbidden = requireBranchIdForRole(session);
    if (forbidden) return forbidden;

    const branchId = getBranchIdFromSession(session);
    const { searchParams } = new URL(request.url);
    const fromRaw = searchParams.get("from")?.trim() || null;
    const toRaw = searchParams.get("to")?.trim() || null;
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim() || null;
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10) || 10));
    const skip = (page - 1) * limit;

    const andConditions: Prisma.ExpenseWhereInput[] = [EXPENSE_NOT_DELETED];

    if (branchId) {
      andConditions.push({ OR: [{ branchId }, ...mongoNullOrUnset("branchId").OR] });
    }

    if (search) {
      andConditions.push({ title: { contains: search } });
    }

    const fromDate = fromRaw ? new Date(fromRaw) : null;
    const toDate = toRaw ? new Date(toRaw) : null;
    const fromValid = fromDate && !Number.isNaN(fromDate.getTime());
    const toValid = toDate && !Number.isNaN(toDate.getTime());
    if (fromValid || toValid) {
      const range: { gte?: Date; lte?: Date } = {};
      if (fromValid) range.gte = startOfDay(fromDate!);
      if (toValid) range.lte = endOfDay(toDate!);
      if (Object.keys(range).length > 0) andConditions.push({ expenseDate: range });
    }

    if (category && expenseCategoryEnum.safeParse(category).success) {
      andConditions.push({ category: category as "UTILITIES" | "RENT" | "SALARIES" | "SUPPLIES" | "MAINTENANCE" | "TRANSPORT" | "ADMIN" | "OTHER" });
    }

    const where: Prisma.ExpenseWhereInput = { AND: andConditions };

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        include: {
          createdByUser: { select: { id: true, email: true } },
        },
        orderBy: { expenseDate: "desc" },
        skip,
        take: limit,
      }),
      prisma.expense.count({ where }),
    ]);

    // Response shape: { success: true, data: { items, total, page, limit } }
    return apiJson({
      items: expenses,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error("Error fetching expenses:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST: Create expense (ADMIN/FINANCIER only)
export async function POST(request: NextRequest) {
  try {
    const unavailable = requireExpenseDelegate(prisma);
    if (unavailable) return unavailable;
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if (!isFinanceAllowed(session)) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }
    const forbidden = requireBranchIdForRole(session);
    if (forbidden) return forbidden;

    const body = await request.json();
    const validation = createExpenseSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.format() },
        { status: 400 }
      );
    }

    const branchId = getBranchIdFromSession(session);
    const expenseDate = validation.data.expenseDate
      ? new Date(validation.data.expenseDate)
      : new Date();

    const expense = await prisma.expense.create({
      data: {
        branchId: branchId ?? undefined,
        amount: validation.data.amount,
        title: validation.data.title,
        category: validation.data.category,
        description: validation.data.description ?? null,
        vendorPayee: validation.data.vendorPayee ?? null,
        paymentMethod: validation.data.paymentMethod ?? null,
        expenseDate,
        createdByUserId: session.user.id,
      },
      include: {
        createdByUser: { select: { id: true, email: true } },
      },
    });

    return apiJson(expense, { status: 201, message: "Expense created successfully" });
  } catch (error) {
    console.error("Error creating expense:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
