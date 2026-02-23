"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DollarSign, Calendar, BarChart3, FileDown } from "lucide-react";
import { useExportReportToPdf } from "@/lib/useExportReportToPdf";
import toast from "react-hot-toast";

export default function DonationsReportPage() {
  const { contentRef, exportToPdf } = useExportReportToPdf();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const handleExportPdf = async () => {
    try {
      await exportToPdf("Donation_Report.pdf");
      toast.success("Report exported as PDF.");
    } catch {
      toast.error("Failed to export PDF.");
    }
  };

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["donations-report", from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await axios.get(`${API}/admin/reports/donations?${params}`);
      return res.data;
    },
  });

  const report = data?.data;

  return (
    <div ref={contentRef} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Donation Report</h1>
          <p className="text-gray-600 mt-2">Summary of donations and allocations by unit and date range</p>
        </div>
        <Button variant="outline" onClick={handleExportPdf}>
          <FileDown className="w-4 h-4 mr-2" />
          Export as PDF
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Date range
          </CardTitle>
          <CardDescription>Optionally filter by donated date</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div>
            <Label>From</Label>
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div>
            <Label>To</Label>
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
          <Button onClick={() => refetch()}>Apply</Button>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">Loading...</CardContent>
        </Card>
      ) : report ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Total Donations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{Number(report.summary?.totalDonations ?? 0).toLocaleString()}</p>
                <p className="text-xs text-gray-500">{report.summary?.donationCount ?? 0} donation(s)</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Total Allocated</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{Number(report.summary?.totalAllocated ?? 0).toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Donation Count</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{report.summary?.donationCount ?? 0}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                By unit
              </CardTitle>
              <CardDescription>Allocation totals per institution unit</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {(report.byUnit ?? []).map((row: any) => (
                  <li key={row.unitId} className="flex justify-between items-center py-2 border-b last:border-0">
                    <span>
                      {row.unitName} <span className="text-gray-500">({row.unitType})</span>
                    </span>
                    <span className="font-semibold">{Number(row.total).toLocaleString()}</span>
                  </li>
                ))}
                {(!report.byUnit || report.byUnit.length === 0) && (
                  <li className="text-gray-500 py-4">No allocations in this period.</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
