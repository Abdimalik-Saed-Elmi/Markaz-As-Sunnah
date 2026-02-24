"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

const MESSAGE = "Feature disabled: tuition-based finance has been removed. The system now only supports Donations, Expenses, and the combined Finance Report.";

export default function FinanceFeatureDisabled() {
  return (
    <div className="p-6 max-w-lg mx-auto">
      <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
            <AlertCircle className="h-5 w-5" />
            <CardTitle>Feature disabled</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-amber-900/90 dark:text-amber-100/90">{MESSAGE}</p>
          <Link href="/dashboard/admin/finance">
            <Button variant="outline" size="sm">Back to Finance Dashboard</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
