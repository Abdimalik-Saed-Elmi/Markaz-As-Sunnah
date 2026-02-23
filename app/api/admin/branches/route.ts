import { NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const role = session.user.role as string;
    const allowedRoles = ["admin", "GLOBAL_SUPER_ADMIN", "BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"];
    if (!allowedRoles.includes(role))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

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
