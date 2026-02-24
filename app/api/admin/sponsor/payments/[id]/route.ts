import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { paidFinanceGoneResponse } from "@/lib/systemSettings";

// GET / PUT / DELETE: Sponsor payments disabled – students are free.
export async function GET(
  _req: NextRequest,
  _ctx: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(AuthOptions);
  if (!session || !isAdminSession(session))
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}

export async function PUT(
  _req: NextRequest,
  _ctx: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(AuthOptions);
  if (!session || !isAdminSession(session))
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}

export async function DELETE(
  _req: NextRequest,
  _ctx: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(AuthOptions);
  if (!session || !isAdminSession(session))
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}
