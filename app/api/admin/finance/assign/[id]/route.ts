import { NextRequest, NextResponse } from "next/server";
import { paidFinanceGoneResponse } from "@/lib/systemSettings";

// GET / PATCH / DELETE: Student fee assignment disabled – students are free.
export async function GET(
  _req: NextRequest,
  _ctx: { params: Promise<{ id: string }> }
) {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}

export async function PATCH(
  _req: NextRequest,
  _ctx: { params: Promise<{ id: string }> }
) {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}

export async function DELETE(
  _req: NextRequest,
  _ctx: { params: Promise<{ id: string }> }
) {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}
