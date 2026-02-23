import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { FEES_DISABLED_MESSAGE } from "@/lib/systemSettings";

export async function GET(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id || !isAdminSession(session))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(
    { code: "FEES_DISABLED", message: FEES_DISABLED_MESSAGE, data: [] },
    { status: 200 }
  );
} 