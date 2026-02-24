"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { parseApiError } from "@/lib/parseApiError";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import toast from "react-hot-toast";
import Link from "next/link";
import { Wallet, AlertCircle } from "lucide-react";

const CATEGORIES = [
  "UTILITIES", "RENT", "SALARIES", "SUPPLIES", "MAINTENANCE", "TRANSPORT", "ADMIN", "OTHER",
];
const PAYMENT_METHODS = ["CASH", "BANK", "MOBILE_MONEY", "CHEQUE", "OTHER"];

export default function AddExpensePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [categoryOther, setCategoryOther] = useState("");
  const [description, setDescription] = useState("");
  const [vendorPayee, setVendorPayee] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));

  const { data: summary } = useQuery({
    queryKey: ["finance-summary"],
    queryFn: async () => {
      const res = await axios.get(`${API}/finance/summary`);
      return res.data?.data ?? null;
    },
  });
  const currentBalance = summary?.balance ?? 0;
  const amountNum = parseFloat(amount);
  const isValidAmount = !isNaN(amountNum) && amountNum > 0;
  const balanceAfter = isValidAmount ? currentBalance - amountNum : currentBalance;
  const wouldBeDebt = isValidAmount && balanceAfter < 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!title.trim() || !category || !amount || isNaN(num) || num <= 0) {
      toast.error("Please enter title, category, and a valid amount.");
      return;
    }
    if (category === "OTHER" && !categoryOther.trim()) {
      toast.error("Please specify what the expense is for when using category Other.");
      return;
    }
    setLoading(true);
    try {
      const desc =
        category === "OTHER" && categoryOther.trim()
          ? categoryOther.trim() + (description.trim() ? "\n" + description.trim() : "")
          : description.trim() || undefined;
      await axios.post(`${API}/finance/expenses`, {
        amount: num,
        title: title.trim(),
        category,
        description: desc,
        vendorPayee: vendorPayee.trim() || undefined,
        paymentMethod: paymentMethod || undefined,
        expenseDate: expenseDate || undefined,
      });
      queryClient.invalidateQueries({ queryKey: ["finance-summary"] });
      queryClient.invalidateQueries({ queryKey: ["finance-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["donations-report-for-finance"] });
      await queryClient.refetchQueries({ queryKey: ["finance-summary"] });
      toast.success("Expense recorded. Balance (donations − expenses) has been updated on all dashboards.");
      router.push("/dashboard/admin/finance");
      router.refresh();
    } catch (err: unknown) {
      toast.error(parseApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <Link
          href="/dashboard/admin/finance/expenses"
          className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          ← Back to Expenses
        </Link>
      </div>
      <Card className="border-violet-200 bg-violet-50/50 dark:bg-violet-950/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Wallet className="h-5 w-5 text-violet-600" />
            Donations & balance
          </CardTitle>
          <CardDescription>
            Expenses reduce the available balance (donations − expenses). Balance can go negative (debt) if expenses exceed donations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          <p className="text-sm font-medium text-violet-900 dark:text-violet-100">
            Available balance now:{" "}
            <span className={currentBalance >= 0 ? "text-violet-700" : "text-rose-600"}>
              {currentBalance >= 0 ? "" : "−"}${Math.abs(currentBalance).toLocaleString()}
            </span>
            {currentBalance < 0 && <span className="text-rose-600 ml-1">(debt)</span>}
          </p>
          {isValidAmount && (
            <p className="text-sm">
              Balance after this expense:{" "}
              <span className={balanceAfter >= 0 ? "text-violet-700 font-medium" : "text-rose-600 font-medium"}>
                {balanceAfter >= 0 ? "" : "−"}${Math.abs(balanceAfter).toLocaleString()}
              </span>
              {wouldBeDebt && (
                <span className="text-rose-600 ml-1 inline-flex items-center gap-1">
                  <AlertCircle className="h-4 w-4 inline" /> (debt)
                </span>
              )}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add Expense</CardTitle>
          <CardDescription>Record an expense (branch-scoped). It will be deducted from the available balance above.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Office supplies"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Amount *</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <Label>Category *</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c.replace("_", " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {category === "OTHER" && (
              <div>
                <Label>Please specify *</Label>
                <Input
                  value={categoryOther}
                  onChange={(e) => setCategoryOther(e.target.value)}
                  placeholder="e.g. Event catering, one-off purchase…"
                />
              </div>
            )}
            <div>
              <Label>Expense date</Label>
              <Input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Vendor / Payee</Label>
              <Input
                value={vendorPayee}
                onChange={(e) => setVendorPayee(e.target.value)}
                placeholder="Who was paid"
              />
            </div>
            <div>
              <Label>Payment method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m} value={m}>{m.replace("_", " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Description</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional notes"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Expense"}
              </Button>
              <Link href="/dashboard/admin/finance/expenses">
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
