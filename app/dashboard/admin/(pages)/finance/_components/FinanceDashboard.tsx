"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Gift, Calendar, List } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { format } from "date-fns";

export default function FinanceDashboard() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data: report, isLoading } = useQuery({
    queryKey: ["donations-report", from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await axios.get(`${API}/admin/reports/donations?${params}`);
      return res.data?.data ?? null;
    },
    staleTime: 60 * 1000,
  });

  const summary = report?.summary ?? { totalDonations: 0, totalAllocated: 0, donationCount: 0 };
  const byUnit = report?.byUnit ?? [];

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      <div className="rounded-lg bg-green-50 border border-green-200 p-4 flex items-center gap-3">
        <span className="text-2xl">✓</span>
        <div>
          <p className="font-semibold text-green-800">Education is Free</p>
          <p className="text-sm text-green-700">Finance is donations-only. Track donor support below.</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Tabarrucaad Dashboard</h1>
          <p className="text-gray-500">Total donations and allocations</p>
        </div>
        <div className="flex gap-3 items-center">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <span className="text-gray-500">to</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <Link href="/dashboard/admin/donations">
            <Button variant="outline">All Donations</Button>
          </Link>
          <Link href="/dashboard/admin/donations/add">
            <Button className="bg-green-600 hover:bg-green-700">
              <Gift className="mr-2 h-4 w-4" />
              Add Donation
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-green-600 to-emerald-600" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-600 text-sm font-medium">Total Donations</CardTitle>
              <div className="p-2 rounded-full bg-green-50">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {isLoading ? "…" : `$${Number(summary.totalDonations || 0).toLocaleString()}`}
            </div>
            <p className="text-sm text-gray-500 mt-1">{summary.donationCount ?? 0} donations</p>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-600 text-sm font-medium">Total Allocated</CardTitle>
              <div className="p-2 rounded-full bg-blue-50">
                <List className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {isLoading ? "…" : `$${Number(summary.totalAllocated || 0).toLocaleString()}`}
            </div>
            <p className="text-sm text-gray-500 mt-1">To units</p>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-amber-500 to-orange-500" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-600 text-sm font-medium">Donation count</CardTitle>
              <div className="p-2 rounded-full bg-amber-50">
                <Gift className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {isLoading ? "…" : (summary.donationCount ?? 0)}
            </div>
            <p className="text-sm text-gray-500 mt-1">In selected period</p>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-violet-500 to-purple-500" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-600 text-sm font-medium">Date range</CardTitle>
              <div className="p-2 rounded-full bg-violet-50">
                <Calendar className="h-6 w-6 text-violet-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium text-gray-800">
              {from || to ? (from && to ? `${format(new Date(from), "MMM d")} – ${format(new Date(to), "MMM d")}` : from ? `From ${format(new Date(from), "MMM d")}` : `To ${format(new Date(to), "MMM d")}`) : "All time"}
            </div>
            <p className="text-sm text-gray-500 mt-1">Filter above</p>
          </CardContent>
        </Card>
      </div>

      {byUnit.length > 0 && (
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-teal-500 to-cyan-500" />
          <CardHeader>
            <CardTitle className="text-gray-700">By unit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {byUnit.map((u: { unitId: string; unitName: string; unitType: string; total: number }) => (
                <div key={u.unitId} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">{u.unitName}</span>
                  <span className="text-sm text-gray-600">${Number(u.total).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-4">
        <Link href="/dashboard/admin/reports/donations">
          <Button variant="outline">Donation Report</Button>
        </Link>
      </div>
    </div>
  );
}
