import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { canSwitchBranch, isBranchScopedRole } from "@/lib/branchContext";
import { ACTIVE_BRANCH_COOKIE } from "@/lib/branchContext";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export async function POST(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role as string;
  const userBranchId = (session.user as { branchId?: string }).branchId;

  // Global admins can switch to any branch; branch-scoped users may only sync to their assigned branch
  if (canSwitchBranch(role)) {
    // allowed
  } else if (isBranchScopedRole(role) && userBranchId) {
    // Allow only if requested branchId matches their assigned branch (sync cookie for consistency)
    let body: { branchId?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    const branchId = typeof body.branchId === "string" ? body.branchId.trim() : null;
    if (branchId !== userBranchId)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (!branchId)
      return NextResponse.json({ error: "branchId required" }, { status: 400 });
    const res = NextResponse.json({ success: true });
    res.cookies.set(ACTIVE_BRANCH_COOKIE, branchId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: COOKIE_MAX_AGE,
      path: "/",
    });
    return res;
  } else {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: { branchId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const branchId = typeof body.branchId === "string" ? body.branchId.trim() : null;
  if (!branchId)
    return NextResponse.json({ error: "branchId required" }, { status: 400 });

  const res = NextResponse.json({ success: true });
  res.cookies.set(ACTIVE_BRANCH_COOKIE, branchId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
  return res;
}
