"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DollarSign, TrendingDown, Wallet, ArrowRightLeft, FileDown } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function FinanceReportPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const { data: summary, isLoading, isError, error } = useQuery({
    queryKey: ["finance-summary", from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await axios.get(`${API}/finance/summary?${params}`);
      if (!res.data?.success) throw new Error(res.data?.message ?? "Failed to load summary");
      return res.data?.data ?? null;
    },
  });

  const { data: donationsReport } = useQuery({
    queryKey: ["donations-report-for-finance", from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await axios.get(`${API}/admin/reports/donations?${params}`);
      return res.data?.data ?? null;
    },
  });
  const byUnit = (donationsReport?.byUnit ?? []) as { unitId: string; unitName: string; unitType: string; total: number }[];
  const totalAllocated = donationsReport?.summary?.totalAllocated ?? 0;

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const url = `${API}/admin/reports/finance/pdf?${params}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Failed to generate PDF");
      }
      const blob = await res.blob();
      const fromStr = from ? format(new Date(from), "yyyy-MM-dd") : "start";
      const toStr = to ? format(new Date(to), "yyyy-MM-dd") : "end";
      const filename = `finance-report-${fromStr}_to_${toStr}.pdf`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success("PDF downloaded.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to download PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const totalDonations = summary?.totalDonations ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;
  const balance = summary?.balance ?? 0;
  const byCategory = summary?.breakdownExpensesByCategory ?? {};
  const byMonth = summary?.breakdownByMonth ?? [];
  const recent = summary?.recentTransactions ?? [];
  const hasData = totalDonations > 0 || totalExpenses > 0;

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Finance Report</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-red-600 font-medium">Failed to load financial data.</p>
            <p className="text-gray-500 text-sm mt-1">{error instanceof Error ? error.message : "Please try again."}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Finance Report</h1>
          <p className="text-gray-600 mt-2 max-w-xl">
            Unified view of all financial data: donations (money in) and expenses (where money is spent). Balance = Donations − Expenses; it can go negative (debt) when expenses exceed donations.
          </p>
        </div>
        <Button variant="outline" onClick={handleDownloadPdf} disabled={downloadingPdf}>
          <FileDown className="w-4 h-4 mr-2" />
          {downloadingPdf ? "Downloading…" : "Download PDF"}
        </Button>
      </div>

      <Card>
        <CardHeader className="border-b bg-gray-50/50">
          <div className="flex flex-wrap gap-3 items-center">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" />
            <span className="text-gray-500">to</span>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" />
            {!from && !to && (
              <span className="text-sm text-gray-500">No date range = all-time totals</span>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-8 pt-6">
          {/* Summary cards: donations → expenses → balance */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-green-50 border border-green-100">
              <div className="flex items-center gap-2 text-green-800 font-medium">
                <DollarSign className="w-5 h-5" /> Money in (Donations)
              </div>
              <div className="text-2xl font-bold text-green-900 mt-1">
                {isLoading ? "…" : `$${Number(totalDonations).toLocaleString()}`}
              </div>
              <p className="text-sm text-green-700 mt-1">Donor contributions in period</p>
            </div>
            <div className="p-5 rounded-xl bg-red-50 border border-red-100">
              <div className="flex items-center gap-2 text-red-800 font-medium">
                <TrendingDown className="w-5 h-5" /> Money out (Expenses)
              </div>
              <div className="text-2xl font-bold text-red-900 mt-1">
                {isLoading ? "…" : `$${Number(totalExpenses).toLocaleString()}`}
              </div>
              <p className="text-sm text-red-700 mt-1">Spending in period</p>
            </div>
            <div className="p-5 rounded-xl bg-violet-50 border border-violet-100">
              <div className="flex items-center gap-2 text-violet-800 font-medium">
                <Wallet className="w-5 h-5" /> {balance >= 0 ? "Balance" : "Balance (debt)"}
              </div>
              <div className={`text-2xl font-bold mt-1 ${balance >= 0 ? "text-violet-900" : "text-red-700"}`}>
                {isLoading ? "…" : (balance >= 0 ? "" : "−") + `$${Math.abs(Number(balance)).toLocaleString()}`}
              </div>
              <p className="text-sm text-violet-700 mt-1">
                {balance >= 0 ? "Donations − Expenses" : "Expenses exceed donations"}
              </p>
            </div>
          </div>

          {/* Connection line */}
          {hasData && (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <ArrowRightLeft className="w-4 h-4" />
              <span>Donations fund operations; expenses show where that money is spent.</span>
            </div>
          )}

          {/* Donations allocated by unit (link between donations and usage) */}
          {byUnit.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Where donations were allocated (by unit)</h3>
              <div className="space-y-2">
                {byUnit.map((u) => (
                  <div key={u.unitId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-700">{u.unitName} <span className="text-gray-500 font-normal">({u.unitType})</span></span>
                    <span className="text-green-700 font-medium">${Number(u.total).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-2">Total allocated: ${Number(totalAllocated).toLocaleString()}</p>
            </div>
          )}

          {/* Expenses by category */}
          {Object.keys(byCategory).length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Where money was spent (by category)</h3>
              <div className="space-y-2">
                {Object.entries(byCategory)
                  .sort((a: [string, unknown], b: [string, unknown]) => (Number(b[1]) - Number(a[1])))
                  .map(([cat, amount]) => (
                    <div key={cat} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-700">{cat.replace(/_/g, " ")}</span>
                      <span className="text-red-700 font-medium">${Number(amount).toLocaleString()}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* By month */}
          {byMonth.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">By month (donations vs expenses)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-gray-600">
                      <th className="pb-2 pr-4">Month</th>
                      <th className="pb-2 pr-4 text-green-700">Donations</th>
                      <th className="pb-2 text-red-700">Expenses</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byMonth.map((row: { month: string; donations: number; expenses: number }) => (
                      <tr key={row.month} className="border-b border-gray-100">
                        <td className="py-2 pr-4 font-medium text-gray-800">{row.month}</td>
                        <td className="py-2 pr-4 text-green-700">+${Number(row.donations).toLocaleString()}</td>
                        <td className="py-2 text-red-700">−${Number(row.expenses).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recent transactions (donations + expenses together) */}
          {recent.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Recent transactions (donations & expenses)</h3>
              <div className="space-y-2">
                {recent.slice(0, 15).map((t: { type: string; id: string; title?: string; date: string; amount: number }) => (
                  <div
                    key={`${t.type}-${t.id}`}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm"
                  >
                    <span className="text-gray-700">
                      {t.type === "donation" ? "Donation" : (t.title ?? "Expense")} · {format(new Date(t.date), "MMM d, yyyy")}
                    </span>
                    <span className={`font-medium ${t.type === "donation" ? "text-green-700" : "text-red-700"}`}>
                      {t.type === "donation" ? "+" : "−"}${Number(t.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isLoading && !hasData && (
            <div className="text-center py-10 text-gray-500">
              <p>No donations or expenses yet.</p>
              <p className="text-sm mt-1">{from || to ? "Try a different date range or clear dates for all-time." : "Add donations and expenses from the Finance menu."}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
