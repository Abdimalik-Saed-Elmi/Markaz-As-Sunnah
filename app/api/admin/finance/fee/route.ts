import { NextRequest, NextResponse } from "next/server";
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

// GET: Fetch fees (disabled - donations only)
export async function GET(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
}

// POST: Create a new fee record (disabled - donations only)
export async function POST(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
}