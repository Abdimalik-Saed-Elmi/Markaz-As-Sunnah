import { NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isStaffManagementSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id || !isStaffManagementSession(session))
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const role = session.user.role as string;
    const branchScoped = ["BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"].includes(role);
    const branchId = (session.user as { branchId?: string | null }).branchId;
    const where = branchScoped && branchId
      ? { id: branchId, isActive: true }
      : { isActive: true };
    const branches = await prisma.branch.findMany({
      where,
      orderBy: { type: "asc" },
    });
    return NextResponse.json({ success: true, data: branches });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch branches" }, { status: 500 });
  }
}
