import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isFinanceAllowed } from "@/lib/auth";
import { getEffectiveBranchId } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";
import { getFinanceSummaryData } from "@/lib/getFinanceSummaryData";
import { generateFinanceReportPdf } from "@/lib/generateFinanceReportPdf";
import { format } from "date-fns";

/**
 * GET /api/admin/reports/finance/pdf
 * Server-side PDF export of the same finance report data as the UI (single source of truth).
 * Requires ADMIN or FINANCIER (403 for unauthorized).
 * Branch-scoped when opened from institution context (cookie or ?branchId=).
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

    const { searchParams } = new URL(request.url);
    const branchIdParam = searchParams.get("branchId");
    const branchId = branchIdParam || getEffectiveBranchId(request, session as SessionWithBranch);
    const fromRaw = searchParams.get("from")?.trim() || null;
    const toRaw = searchParams.get("to")?.trim() || null;

    const data = await getFinanceSummaryData(branchId, fromRaw, toRaw);
    const pdfBuffer = generateFinanceReportPdf(data);

    const fromStr = fromRaw ? format(new Date(fromRaw), "yyyy-MM-dd") : "start";
    const toStr = toRaw ? format(new Date(toRaw), "yyyy-MM-dd") : "end";
    const filename = `finance-report-${fromStr}_to_${toStr}.pdf`;

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdfBuffer.length),
      },
    });
  } catch (error) {
    console.error("Error generating finance report PDF:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
