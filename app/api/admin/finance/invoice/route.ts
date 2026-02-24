import { NextRequest, NextResponse } from "next/server";
import { paidFinanceGoneResponse } from "@/lib/systemSettings";

// GET / POST: Invoices disabled – students are free (donations + expenses only).
export async function GET() {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}

export async function POST() {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}
