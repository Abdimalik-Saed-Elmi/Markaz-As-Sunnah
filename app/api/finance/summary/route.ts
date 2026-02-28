import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getBranchIdFromSession, requireBranchIdForRole, apiJson } from "@/lib/apiHelpers";
import { getFinanceSummaryData } from "@/lib/getFinanceSummaryData";

/**
 * GET /api/finance/summary
 * Single source of truth for financial totals. Uses getFinanceSummaryData (same as PDF export).
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if (!isFinanceAllowed(session)) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }
    const forbidden = requireBranchIdForRole(session);
    if (forbidden) return forbidden;

    const branchId = getBranchIdFromSession(session);
    const { searchParams } = new URL(request.url);
    const fromRaw = searchParams.get("from")?.trim() || null;
    const toRaw = searchParams.get("to")?.trim() || null;
    const groupBy = searchParams.get("groupBy") || "month";

    const data = await getFinanceSummaryData(branchId, fromRaw, toRaw);

    return apiJson({
      ...data,
      totalAllocated: data.totalAllocated ?? 0,
      breakdownByMonth: groupBy === "category" ? undefined : data.breakdownByMonth,
    });
  } catch (error) {
    console.error("Error fetching finance summary:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
