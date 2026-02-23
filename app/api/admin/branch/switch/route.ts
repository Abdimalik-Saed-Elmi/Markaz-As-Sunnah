import { NextResponse } from "next/server";

/** Branch switching is disabled. This API is kept for compatibility and returns 410 Gone. */
export async function POST() {
  return NextResponse.json(
    { error: "Branch switching is disabled." },
    { status: 410 }
  );
}
