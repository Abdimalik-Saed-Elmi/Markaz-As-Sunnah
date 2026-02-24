"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Info } from "lucide-react";
import Link from "next/link";

export default function FinancialSummaryReport() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/reports">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Reports
          </Button>
        </Link>
      </div>
      <Card className="border-amber-200 bg-amber-50/50">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Info className="w-12 h-12 text-amber-600 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Feature disabled</h2>
          <p className="text-gray-600 max-w-md mb-4">
            Tuition-based finance has been removed. Use the Finance Report for donations and expenses.
          </p>
          <Link href="/dashboard/admin/reports/finance">
            <Button variant="outline" size="sm">Finance Report (Donations + Expenses)</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
