import type { Prisma } from "@prisma/client";
import prisma from "@/prisma/client";
import { startOfDay, endOfDay } from "date-fns";
import { EXPENSE_NOT_DELETED, mongoNullOrUnset } from "@/lib/apiHelpers";

export type FinanceSummaryData = {
  totalDonations: number;
  totalExpenses: number;
  balance: number;
  donationCount: number;
  expenseCount: number;
  totalAllocated: number;
  breakdownExpensesByCategory: Record<string, number>;
  breakdownByMonth: { month: string; donations: number; expenses: number }[];
  recentTransactions: { id: string; type: "donation" | "expense"; amount: number; date: Date; sponsorId?: string; title?: string; category?: string }[];
  dateRange: { from: string | null; to: string | null };
};

/**
 * Single source of truth for finance report/summary. Used by GET /api/finance/summary and PDF export.
 * Applies same branch + date rules: when branchId set, allow branchId OR null; dates inclusive startOfDay/endOfDay.
 */
export async function getFinanceSummaryData(
  branchId: string | null,
  fromRaw: string | null,
  toRaw: string | null
): Promise<FinanceSummaryData> {
  const fromDate = fromRaw ? new Date(fromRaw) : null;
  const toDate = toRaw ? new Date(toRaw) : null;
  const fromValid = fromDate && !Number.isNaN(fromDate.getTime());
  const toValid = toDate && !Number.isNaN(toDate.getTime());
  const useDateRange = fromValid || toValid;

  const donationWhere: Prisma.DonationWhereInput = {};
  const expenseAnd: Prisma.ExpenseWhereInput[] = [EXPENSE_NOT_DELETED];

  if (branchId) {
    donationWhere.OR = [{ branchId }, ...mongoNullOrUnset("branchId").OR];
    expenseAnd.push({ OR: [{ branchId }, ...mongoNullOrUnset("branchId").OR] });
  }
  if (useDateRange) {
    const range: { gte?: Date; lte?: Date } = {};
    if (fromValid) range.gte = startOfDay(fromDate!);
    if (toValid) range.lte = endOfDay(toDate!);
    if (Object.keys(range).length > 0) {
      donationWhere.donatedAt = range;
      expenseAnd.push({ expenseDate: range });
    }
  }

  const expenseWhere: Prisma.ExpenseWhereInput = { AND: expenseAnd };

  const [donationAgg, expenseAgg, donations, expenses, allocationAgg] = await Promise.all([
    prisma.donation.aggregate({
      where: donationWhere,
      _sum: { amount: true },
      _count: { id: true },
    }),
    prisma.expense.aggregate({
      where: expenseWhere,
      _sum: { amount: true },
      _count: { id: true },
    }),
    prisma.donation.findMany({
      where: donationWhere,
      select: { id: true, amount: true, donatedAt: true, sponsorId: true },
      orderBy: { donatedAt: "desc" },
    }),
    prisma.expense.findMany({
      where: expenseWhere,
      select: { id: true, amount: true, title: true, category: true, expenseDate: true },
      orderBy: { expenseDate: "desc" },
    }),
    prisma.donationAllocation.aggregate({
      where: { donation: donationWhere },
      _sum: { amount: true },
    }),
  ]);

  const totalDonations = Number(donationAgg._sum?.amount ?? 0);
  const totalExpenses = Number(expenseAgg._sum?.amount ?? 0);
  const balance = totalDonations - totalExpenses;
  const donationCount = donationAgg._count?.id ?? 0;
  const expenseCount = expenseAgg._count?.id ?? 0;
  const totalAllocated = Number(allocationAgg._sum?.amount ?? 0);

  const breakdownExpensesByCategory: Record<string, number> = {};
  for (const e of expenses) {
    const cat = e.category;
    breakdownExpensesByCategory[cat] = (breakdownExpensesByCategory[cat] ?? 0) + e.amount;
  }

  const byMonth: Record<string, { donations: number; expenses: number }> = {};
  const toMonthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  for (const d of donations) {
    const key = toMonthKey(new Date(d.donatedAt));
    if (!byMonth[key]) byMonth[key] = { donations: 0, expenses: 0 };
    byMonth[key].donations += d.amount;
  }
  for (const e of expenses) {
    const key = toMonthKey(new Date(e.expenseDate));
    if (!byMonth[key]) byMonth[key] = { donations: 0, expenses: 0 };
    byMonth[key].expenses += e.amount;
  }
  const breakdownByMonth = Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, values]) => ({ month, ...values }));

  const recentDonations = donations.slice(0, 10).map((d) => ({
    id: d.id,
    type: "donation" as const,
    amount: d.amount,
    date: d.donatedAt,
    sponsorId: d.sponsorId,
  }));
  const recentExpenses = expenses.slice(0, 10).map((e) => ({
    id: e.id,
    type: "expense" as const,
    amount: e.amount,
    title: e.title,
    category: e.category,
    date: e.expenseDate,
  }));
  const withTs = (arr: { date: Date }[]) =>
    arr.map((r) => ({ ...r, _ts: new Date(r.date).getTime() }));
  const recentTransactions = [...withTs(recentDonations), ...withTs(recentExpenses)]
    .sort((a, b) => (b as { _ts: number })._ts - (a as { _ts: number })._ts)
    .slice(0, 15)
    .map(({ _ts, ...rest }) => rest);

  return {
    totalDonations,
    totalExpenses,
    balance,
    donationCount,
    expenseCount,
    totalAllocated,
    breakdownExpensesByCategory,
    breakdownByMonth,
    recentTransactions,
    dateRange: { from: fromRaw || null, to: toRaw || null },
  };
}
