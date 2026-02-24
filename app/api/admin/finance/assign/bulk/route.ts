import { NextRequest, NextResponse } from "next/server";
import { paidFinanceGoneResponse } from "@/lib/systemSettings";

// POST: Bulk fee assignment disabled – students are free.
export async function POST() {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}
