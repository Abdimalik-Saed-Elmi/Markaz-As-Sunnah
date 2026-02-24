import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getBranchIdFromSession, requireBranchIdForRole, requireExpenseDelegate, apiJson, EXPENSE_NOT_DELETED, mongoNullOrUnset } from "@/lib/apiHelpers";
import { z } from "zod";

const expenseCategoryEnum = z.enum([
  "UTILITIES", "RENT", "SALARIES", "SUPPLIES", "MAINTENANCE", "TRANSPORT", "ADMIN", "OTHER",
]);
const paymentMethodEnum = z.enum(["CASH", "BANK", "MOBILE_MONEY", "CHEQUE", "OTHER"]);

const updateExpenseSchema = z.object({
  amount: z.number().positive().optional(),
  title: z.string().min(1).optional(),
  category: expenseCategoryEnum.optional(),
  description: z.string().optional(),
  vendorPayee: z.string().optional(),
  paymentMethod: paymentMethodEnum.optional(),
  expenseDate: z.string().or(z.date()).optional(),
});

function buildWhere(id: string, session: { user?: { branchId?: string | null } } | null) {
  const branchId = session?.user?.branchId ?? null;
  const conditions: Record<string, unknown>[] = [EXPENSE_NOT_DELETED];
  if (branchId) conditions.push({ OR: [{ branchId }, ...mongoNullOrUnset("branchId").OR] });
  return { id, AND: conditions };
}

// GET: Single expense
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const expense = await prisma.expense.findFirst({
      where: buildWhere(id, session),
      include: {
        createdByUser: { select: { id: true, email: true } },
      },
    });

    if (!expense) {
      return NextResponse.json({ success: false, message: "Expense not found" }, { status: 404 });
    }
    return apiJson(expense);
  } catch (error) {
    console.error("Error fetching expense:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// PATCH: Update expense
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await request.json();
    const validation = updateExpenseSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.format() },
        { status: 400 }
      );
    }

    const existing = await prisma.expense.findFirst({
      where: buildWhere(id, session),
    });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Expense not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (validation.data.amount !== undefined) data.amount = validation.data.amount;
    if (validation.data.title !== undefined) data.title = validation.data.title;
    if (validation.data.category !== undefined) data.category = validation.data.category;
    if (validation.data.description !== undefined) data.description = validation.data.description;
    if (validation.data.vendorPayee !== undefined) data.vendorPayee = validation.data.vendorPayee;
    if (validation.data.paymentMethod !== undefined) data.paymentMethod = validation.data.paymentMethod;
    if (validation.data.expenseDate !== undefined) {
      data.expenseDate = new Date(validation.data.expenseDate);
    }

    const updated = await prisma.expense.update({
      where: { id },
      data,
      include: {
        createdByUser: { select: { id: true, email: true } },
      },
    });

    return apiJson(updated, { message: "Expense updated successfully" });
  } catch (error) {
    console.error("Error updating expense:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE: Soft delete
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const existing = await prisma.expense.findFirst({
      where: buildWhere(id, session),
    });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Expense not found" }, { status: 404 });
    }

    await prisma.expense.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return apiJson({ id }, { message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Error deleting expense:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
