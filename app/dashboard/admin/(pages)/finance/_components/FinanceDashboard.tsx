"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Gift, TrendingDown, Wallet, FileText, ArrowRight, List } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState } from "react";

export default function FinanceDashboard() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data: financeSummary, isLoading: summaryLoading } = useQuery({
    queryKey: ["finance-summary", from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await axios.get(`${API}/finance/summary?${params}`);
      if (!res.data?.success) throw new Error(res.data?.message ?? "Failed to load summary");
      return res.data?.data ?? null;
    },
    staleTime: 0,
  });

  const { data: donationsReport } = useQuery({
    queryKey: ["donations-report", from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await axios.get(`${API}/admin/reports/donations?${params}`);
      if (!res.data?.success && res.status >= 400) return null;
      return res.data?.data ?? res.data ?? null;
    },
    staleTime: 60 * 1000,
  });

  const totalDonations = Number(financeSummary?.totalDonations ?? 0);
  const totalExpenses = Number(financeSummary?.totalExpenses ?? 0);
  const balance = Number(financeSummary?.balance ?? totalDonations - totalExpenses);
  const donationCount = Number(financeSummary?.donationCount ?? donationsReport?.summary?.donationCount ?? 0);
  const expenseCount = Number(financeSummary?.expenseCount ?? 0);
  const totalAllocated = Number(
    financeSummary?.totalAllocated ??
    donationsReport?.summary?.totalAllocated ??
    0
  );
  const byUnit = (donationsReport?.byUnit ?? []) as { unitId: string; unitName: string; unitType: string; total: number }[];
  const cardsLoading = summaryLoading;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Finance Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Donations (money in) and expenses (money out). All data is synced with the Finance Report.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-36 h-9 text-sm"
          />
          <span className="text-gray-400 text-sm">to</span>
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-36 h-9 text-sm"
          />
        </div>
      </div>

      {/* Summary cards — single row, clear hierarchy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/20 dark:to-background">
          <CardHeader className="pb-1 pt-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-emerald-800 dark:text-emerald-200">Donations</CardTitle>
              <div className="p-2 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/30">
                <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-5">
            <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
              {cardsLoading ? "—" : `$${Number(totalDonations).toLocaleString()}`}
            </div>
            <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
              {cardsLoading ? "—" : `${donationCount} transaction${donationCount === 1 ? "" : "s"}`}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-rose-50 to-white dark:from-rose-950/20 dark:to-background">
          <CardHeader className="pb-1 pt-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-rose-800 dark:text-rose-200">Expenses</CardTitle>
              <div className="p-2 rounded-lg bg-rose-100/80 dark:bg-rose-900/30">
                <TrendingDown className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-5">
            <div className="text-2xl font-bold text-rose-900 dark:text-rose-100">
              {cardsLoading ? "—" : `$${Number(totalExpenses).toLocaleString()}`}
            </div>
            <p className="text-xs text-rose-700/80 dark:text-rose-300/80 mt-0.5">
              {cardsLoading ? "—" : `${expenseCount} transaction${expenseCount === 1 ? "" : "s"}`}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-violet-50 to-white dark:from-violet-950/20 dark:to-background">
          <CardHeader className="pb-1 pt-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-violet-800 dark:text-violet-200">Balance</CardTitle>
              <div className="p-2 rounded-lg bg-violet-100/80 dark:bg-violet-900/30">
                <Wallet className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-5">
            <div className={`text-2xl font-bold ${balance >= 0 ? "text-violet-900 dark:text-violet-100" : "text-rose-700 dark:text-rose-300"}`}>
              {cardsLoading ? "—" : (balance >= 0 ? "" : "−") + `$${Math.abs(Number(balance)).toLocaleString()}`}
            </div>
            <p className="text-xs text-violet-700/80 dark:text-violet-300/80 mt-0.5">
              {balance >= 0 ? "Donations − Expenses" : "Debt (expenses exceed donations)"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-sky-50 to-white dark:from-sky-950/20 dark:to-background">
          <CardHeader className="pb-1 pt-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-sky-800 dark:text-sky-200">Allocated</CardTitle>
              <div className="p-2 rounded-lg bg-sky-100/80 dark:bg-sky-900/30">
                <List className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-5">
            <div className="text-2xl font-bold text-sky-900 dark:text-sky-100">
              {cardsLoading ? "—" : `$${Number(totalAllocated).toLocaleString()}`}
            </div>
            <p className="text-xs text-sky-700/80 dark:text-sky-300/80 mt-0.5">To units</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions + Finance Report CTA */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick actions</CardTitle>
          <p className="text-sm text-gray-500">Record or view financial data. Changes sync everywhere.</p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/dashboard/admin/donations">
            <Button variant="outline" size="sm">All Donations</Button>
          </Link>
          <Link href="/dashboard/admin/donations/add">
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
              <Gift className="mr-2 h-4 w-4" /> Add Donation
            </Button>
          </Link>
          <Link href="/dashboard/admin/finance/expenses">
            <Button variant="outline" size="sm">All Expenses</Button>
          </Link>
          <Link href="/dashboard/admin/finance/expenses/add">
            <Button variant="outline" size="sm">Add Expense</Button>
          </Link>
          <Link href="/dashboard/admin/reports/finance" className="ml-auto">
            <Button variant="default" size="sm">
              <FileText className="mr-2 h-4 w-4" /> Finance Report
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Allocations by unit */}
      {byUnit.length > 0 && (
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Donations allocated by unit</CardTitle>
            <p className="text-sm text-gray-500">Where donation amounts are assigned</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {byUnit.map((u) => (
                <div key={u.unitId} className="flex justify-between items-center py-2 px-3 rounded-md bg-gray-50 dark:bg-gray-900/50">
                  <span className="font-medium text-gray-800 dark:text-gray-200">{u.unitName}</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">${Number(u.total).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Footer note */}
      <p className="text-xs text-gray-400 text-center">
        Education is free. Balance = Donations − Expenses and updates automatically when you add or edit donations or expenses. Use the Finance Report for the full picture and PDF export.
      </p>
    </div>
  );
}
