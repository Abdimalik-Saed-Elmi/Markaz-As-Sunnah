import { NextRequest, NextResponse } from "next/server";
import { paidFinanceGoneResponse } from "@/lib/systemSettings";

// All methods disabled – students are free (donations + expenses only).
export async function GET(
  _req: NextRequest,
  _ctx: { params: Promise<{ id: string }> }
) {
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}

export async function PUT(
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
