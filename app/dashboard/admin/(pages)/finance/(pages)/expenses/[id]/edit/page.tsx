"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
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

const CATEGORIES = [
  "UTILITIES", "RENT", "SALARIES", "SUPPLIES", "MAINTENANCE", "TRANSPORT", "ADMIN", "OTHER",
];
const PAYMENT_METHODS = ["CASH", "BANK", "MOBILE_MONEY", "CHEQUE", "OTHER"];

export default function EditExpensePage() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const id = params?.id as string;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [categoryOther, setCategoryOther] = useState("");
  const [description, setDescription] = useState("");
  const [vendorPayee, setVendorPayee] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [expenseDate, setExpenseDate] = useState("");

  useEffect(() => {
    if (!id) return;
    axios
      .get(`${API}/finance/expenses/${id}`)
      .then((res) => {
        const d = res.data?.data;
        if (d) {
          setAmount(String(d.amount));
          setTitle(d.title ?? "");
          setCategory(d.category ?? "");
          if (d.category === "OTHER" && d.description) {
            const desc = d.description;
            const idx = desc.indexOf("\n");
            setCategoryOther(idx >= 0 ? desc.slice(0, idx) : desc);
            setDescription(idx >= 0 ? desc.slice(idx + 1).trim() : "");
          } else {
            setDescription(d.description ?? "");
          }
          setVendorPayee(d.vendorPayee ?? "");
          setPaymentMethod(d.paymentMethod ?? "");
          setExpenseDate(d.expenseDate ? new Date(d.expenseDate).toISOString().slice(0, 10) : "");
        }
      })
      .catch(() => toast.error("Failed to load expense"))
      .finally(() => setFetching(false));
  }, [id]);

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
      await axios.patch(`${API}/finance/expenses/${id}`, {
        amount: num,
        title: title.trim(),
        category,
        description: desc,
        vendorPayee: vendorPayee.trim() || undefined,
        paymentMethod: paymentMethod || undefined,
        expenseDate: expenseDate || undefined,
      });
      toast.success("Expense updated successfully.");
      queryClient.invalidateQueries({ queryKey: ["finance-summary"] });
      queryClient.invalidateQueries({ queryKey: ["finance-expenses"] });
      router.push("/dashboard/admin/finance/expenses");
      router.refresh();
    } catch (err: unknown) {
      toast.error(parseApiError(err));
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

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
      <Card>
        <CardHeader>
          <CardTitle>Edit Expense</CardTitle>
          <CardDescription>Update expense details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Office supplies" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Amount *</Label>
                <Input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              </div>
              <div>
                <Label>Category *</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c.replace("_", " ")}</SelectItem>)}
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
              <Input type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
            </div>
            <div>
              <Label>Vendor / Payee</Label>
              <Input value={vendorPayee} onChange={(e) => setVendorPayee(e.target.value)} />
            </div>
            <div>
              <Label>Payment method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{m.replace("_", " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save"}</Button>
              <Link href="/dashboard/admin/finance/expenses"><Button type="button" variant="outline">Cancel</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
