"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, TrendingDown } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { parseApiError } from "@/lib/parseApiError";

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

export default function ExpensesPage() {
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [category, setCategory] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["finance-expenses", page, from, to, category],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString(), limit: "20" });
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      if (category) params.set("category", category);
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

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center gap-4">
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-40"
            />
            <span className="text-gray-500">to</span>
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-40"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm w-40"
            >
              <option value="">All categories</option>
              {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {isError && errorMessage ? (
            <div className="text-center py-12 rounded-lg bg-amber-50 border border-amber-200">
              <h3 className="text-lg font-medium text-amber-900 mb-2">Could not load expenses</h3>
              <p className="text-amber-800 text-sm mb-4 max-w-md mx-auto">{errorMessage}</p>
              <Button variant="outline" onClick={() => refetch()}>Retry</Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="text-center py-12">
              <TrendingDown className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses yet</h3>
              <p className="text-gray-600 mb-4">Record an expense to track spending.</p>
              <Link href="/dashboard/admin/finance/expenses/add">
                <Button><Plus className="w-4 h-4 mr-2" /> Add Expense</Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {expenses.map((e: { id: string; title: string; category: string; amount: number; expenseDate: string }) => (
                  <div
                    key={e.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-full bg-red-100">
                        <TrendingDown className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <p className="font-medium">{e.title}</p>
                        <p className="text-sm text-gray-500">
                          {CATEGORY_LABELS[e.category] ?? e.category} · {format(new Date(e.expenseDate), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-red-700">${Number(e.amount).toLocaleString()}</span>
                      <Link href={`/dashboard/admin/finance/expenses/${e.id}/edit`}>
                        <Button variant="outline" size="sm">Edit</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              {pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="flex items-center px-2 text-sm text-gray-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
