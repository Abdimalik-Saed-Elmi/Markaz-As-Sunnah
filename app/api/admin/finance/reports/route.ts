import { NextRequest, NextResponse } from "next/server";
import { paidFinanceGoneResponse } from "@/lib/systemSettings";

// GET: Fee/invoice financial reports disabled – students are free. Use /api/finance/summary and Finance Report.
export async function GET() {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}
