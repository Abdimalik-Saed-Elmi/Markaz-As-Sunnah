"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  TrendingDown,
  Eye,
  Pencil,
  Calendar,
  CreditCard,
  User,
  Mail,
  Clock,
  FileText,
  Search,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { parseApiError } from "@/lib/parseApiError";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const CATEGORY_LABELS: Record<string, string> = {
  UTILITIES: "Utilities",
  RENT: "Rent",
  SALARIES: "Salaries",
  SUPPLIES: "Supplies",
  MAINTENANCE: "Maintenance",
  TRANSPORT: "Transport",
  ADMIN: "Admin",
  OTHER: "Other",
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  BANK: "Bank",
  MOBILE_MONEY: "Mobile Money",
  CHEQUE: "Cheque",
  OTHER: "Other",
};

type ExpenseItem = {
  id: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  description?: string | null;
  vendorPayee?: string | null;
  paymentMethod?: string | null;
  createdAt: string;
  updatedAt: string;
  createdByUser?: { id: string; email: string } | null;
};

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

function ExpenseViewDialog({
  expense,
  open,
  onOpenChange,
}: {
  expense: ExpenseItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!expense) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg overflow-hidden rounded-xl border-0 p-0 shadow-xl ring-1 ring-border/50">
        {/* Header with accent */}
        <div className="bg-gradient-to-br from-muted/50 to-muted/30 px-6 pr-12 pt-6 pb-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold tracking-tight text-foreground">
              {expense.title}
            </DialogTitle>
          </DialogHeader>
          <Badge
            variant="secondary"
            className="mt-2 font-medium text-foreground/90"
          >
            {CATEGORY_LABELS[expense.category] ?? expense.category}
          </Badge>
        </div>

        {/* Amount highlight */}
        <div className="border-b bg-destructive/5 px-6 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Amount
          </p>
          <p className="text-2xl font-bold tabular-nums text-destructive">
            ${Number(expense.amount).toLocaleString()}
          </p>
        </div>

        {/* Details grid */}
        <div className="max-h-[50vh] overflow-y-auto px-6 py-4">
          <div className="space-y-1">
            <DetailRow
              icon={Calendar}
              label="Date"
              value={format(new Date(expense.expenseDate), "EEEE, MMM d, yyyy")}
            />
            {expense.paymentMethod && (
              <DetailRow
                icon={CreditCard}
                label="Payment method"
                value={PAYMENT_METHOD_LABELS[expense.paymentMethod] ?? expense.paymentMethod}
              />
            )}
            {expense.vendorPayee && (
              <DetailRow icon={User} label="Vendor / Payee" value={expense.vendorPayee} />
            )}
            {expense.createdByUser?.email && (
              <DetailRow
                icon={Mail}
                label="Recorded by"
                value={
                  <span className="break-all text-foreground">
                    {expense.createdByUser.email}
                  </span>
                }
              />
            )}
            <Separator className="my-2" />
            <DetailRow
              icon={Clock}
              label="Created"
              value={format(new Date(expense.createdAt), "PPp")}
            />
            <DetailRow
              icon={Clock}
              label="Updated"
              value={format(new Date(expense.updatedAt), "PPp")}
            />
          </div>

          {expense.description && (
            <div className="mt-4 rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Description
                </p>
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                {expense.description}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

const PAGE_SIZE = 10;

export default function ExpensesPage() {
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [category, setCategory] = useState("");
  const [searchName, setSearchName] = useState("");
  const [viewExpense, setViewExpense] = useState<ExpenseItem | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["finance-expenses", page, from, to, category, searchName],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: PAGE_SIZE.toString(),
      });
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      if (category) params.set("category", category);
      if (searchName.trim()) params.set("search", searchName.trim());
      const res = await axios.get(`${API}/finance/expenses?${params}`);
      return res.data;
    },
  });

  // API returns { success, data: { items, total, page, limit } }
  const payload = data?.data;
  const items = Array.isArray(payload?.items) ? payload.items : [];
  const total = typeof payload?.total === "number" ? payload.total : 0;
  const pageNum = typeof payload?.page === "number" ? payload.page : 1;
  const limitNum = typeof payload?.limit === "number" ? payload.limit : 20;
  const totalPages = limitNum > 0 ? Math.ceil(total / limitNum) : 0;
  const pagination = { page: pageNum, limit: limitNum, total, totalPages };
  const expenses = items;
  const errorMessage = isError && error ? parseApiError(error) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Expenses</h1>
          <p className="text-muted-foreground text-sm mt-1">Track and manage expenses</p>
        </div>
        <Link href="/dashboard/admin/finance/expenses/add">
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Expense
          </Button>
        </Link>
      </div>

      <Card className="overflow-hidden border-0 shadow-sm ring-1 ring-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                placeholder="Search by name..."
                value={searchName}
                onChange={(e) => {
                  setSearchName(e.target.value);
                  setPage(1);
                }}
                className="h-9 pl-9 rounded-lg border-input bg-background text-sm"
              />
            </div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-lg border border-input bg-background px-3 py-2 text-sm w-40 text-foreground"
            >
              <option value="">All categories</option>
              {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
            <Input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
              className="h-9 w-40 rounded-lg border-input bg-background text-sm"
            />
            <span className="text-muted-foreground text-sm">to</span>
            <Input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
              className="h-9 w-40 rounded-lg border-input bg-background text-sm"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isError && errorMessage ? (
            <div className="mx-4 mt-4 mb-4 text-center rounded-xl border border-destructive/20 bg-destructive/5 py-12">
              <h3 className="text-lg font-semibold text-destructive mb-2">Could not load expenses</h3>
              <p className="text-muted-foreground text-sm mb-4 max-w-md mx-auto">{errorMessage}</p>
              <Button variant="outline" onClick={() => refetch()}>Retry</Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-2 p-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-14 rounded-lg bg-muted/50 animate-pulse"
                />
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6">
              <div className="rounded-full bg-muted/80 p-4 mb-4">
                <TrendingDown className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">No expenses yet</h3>
              <p className="text-muted-foreground text-sm text-center max-w-sm mb-6">
                Record an expense to start tracking spending.
              </p>
              <Link href="/dashboard/admin/finance/expenses/add">
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" /> Add Expense
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b bg-muted/30 hover:bg-muted/30">
                      <TableHead className="font-semibold text-foreground">Title</TableHead>
                      <TableHead className="font-semibold text-foreground">Category</TableHead>
                      <TableHead className="font-semibold text-foreground">Date</TableHead>
                      <TableHead className="text-right font-semibold text-foreground">Amount</TableHead>
                      <TableHead className="w-[120px] text-right font-semibold text-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((e: ExpenseItem) => (
                      <TableRow
                        key={e.id}
                        className="transition-colors hover:bg-muted/40"
                      >
                        <TableCell className="font-medium text-foreground">
                          {e.title}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className="font-normal text-muted-foreground"
                          >
                            {CATEGORY_LABELS[e.category] ?? e.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {format(new Date(e.expenseDate), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-semibold tabular-nums text-destructive">
                            ${Number(e.amount).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <TooltipProvider delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-blue-600 hover:bg-blue-500/10 hover:text-blue-700 dark:hover:bg-blue-500/20 dark:hover:text-blue-400"
                                    onClick={() => {
                                      setViewExpense(e);
                                      setViewDialogOpen(true);
                                    }}
                                    aria-label="View expense details"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">View details</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <TooltipProvider delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Link href={`/dashboard/admin/finance/expenses/${e.id}/edit`}>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-400"
                                      aria-label="Edit expense"
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                  </Link>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">Edit</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <ExpenseViewDialog
                expense={viewExpense}
                open={viewDialogOpen}
                onOpenChange={(open) => {
                  setViewDialogOpen(open);
                  if (!open) setViewExpense(null);
                }}
              />
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t bg-muted/10 px-6 py-4">
                <p className="text-sm text-muted-foreground order-2 sm:order-1">
                  Showing{" "}
                  <span className="font-medium text-foreground">
                    {total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1}
                  </span>
                  –
                  <span className="font-medium text-foreground">
                    {Math.min(pagination.page * pagination.limit, total)}
                  </span>{" "}
                  of <span className="font-medium text-foreground">{total}</span> expenses
                  {PAGE_SIZE < total && (
                    <span className="text-muted-foreground"> (10 per page)</span>
                  )}
                </p>
                {pagination.totalPages > 0 && (
                  <div className="flex items-center gap-2 order-1 sm:order-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-lg"
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground min-w-[6rem] text-center">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-lg"
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
