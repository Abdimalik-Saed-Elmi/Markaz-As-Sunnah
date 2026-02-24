"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Donation-only report has been unified into Finance Report.
 * Redirect so all financial data is in one place.
 */
export default function DonationsReportPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/admin/reports/finance");
  }, [router]);
  return (
    <div className="flex items-center justify-center min-h-[200px] text-gray-500">
      Redirecting to Finance Report…
    </div>
  );
}
