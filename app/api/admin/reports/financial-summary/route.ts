import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { paidFinanceGoneResponse } from "@/lib/systemSettings";

// Fee-based financial summary disabled – students are free. Use /api/finance/summary for donations + expenses.
export async function GET(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session || !isAdminSession(session)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  const res = paidFinanceGoneResponse();
  return NextResponse.json(res.json, { status: res.status });
}
