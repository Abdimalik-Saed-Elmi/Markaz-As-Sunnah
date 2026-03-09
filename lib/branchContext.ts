import type { Session } from "next-auth";
import prisma from "@/prisma/client";
import { BranchType } from "@prisma/client";

const ACTIVE_BRANCH_COOKIE = "activeBranchId";

export { ACTIVE_BRANCH_COOKIE };

export type SessionWithBranch = Session & {
  user: { id?: string; email?: string; role?: string; branchId?: string };
};

const BRANCH_SCOPED_ROLES = ["BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"];
/** Roles that can access all institutions (branch from cookie or selection). */
const GLOBAL_ADMIN_ROLES = ["GLOBAL_SUPER_ADMIN", "admin", "hr"];

/**
 * Get the branch ID that should be used to scope data for this request.
 * - BRANCH_* / branchAdmin: always session.user.branchId (fixed).
 * - GLOBAL_SUPER_ADMIN / admin: cookie activeBranchId, or null (UI should prompt to select branch).
 */
export function getActiveBranchId(
  session: SessionWithBranch | null,
  cookieBranchId: string | undefined
): string | null {
  if (!session?.user) return null;
  const role = session.user.role;
  if (BRANCH_SCOPED_ROLES.includes(role) && session.user.branchId) return session.user.branchId;
  if (GLOBAL_ADMIN_ROLES.includes(role)) return cookieBranchId ?? null;
  return null;
}

/**
 * Require active branch for admin routes; returns 400 if missing (so UI can redirect to branch selection).
 */
export function requireBranchId(
  session: SessionWithBranch | null,
  cookieBranchId: string | undefined
): { branchId: string } | { error: string; status: 400 } {
  const branchId = getActiveBranchId(session, cookieBranchId);
  if (branchId) return { branchId };
  if (session?.user && GLOBAL_ADMIN_ROLES.includes(session.user.role as string))
    return { error: "Please select a branch first.", status: 400 };
  return { error: "Unauthorized or branch required.", status: 400 };
}

/**
 * Async version: for global admins with no activeBranchId cookie, defaults to QURAAN branch
 * so dashboard does not return 400. Branch-scoped roles still use session.user.branchId.
 */
export async function requireBranchIdAsync(
  session: SessionWithBranch | null,
  cookieBranchId: string | undefined
): Promise<{ branchId: string } | { error: string; status: 400 }> {
  if (!session?.user) return { error: "Unauthorized or branch required.", status: 400 };
  const role = session.user.role as string;
  if (BRANCH_SCOPED_ROLES.includes(role) && session.user.branchId)
    return { branchId: session.user.branchId };
  if (GLOBAL_ADMIN_ROLES.includes(role)) {
    const branchId = cookieBranchId ?? (await getQuraanBranchId());
    if (branchId) return { branchId };
    return { error: "Default QURAAN branch not found. Run seed.", status: 400 };
  }
  return { error: "Unauthorized or branch required.", status: 400 };
}

/** Default branch for global admin when cookie is missing. Uses BranchType from schema (QURAAN_BRANCH). */
export async function getQuraanBranchId(): Promise<string | null> {
  const branch = await prisma.branch.findFirst({
    where: { type: BranchType.QURAAN_BRANCH, isActive: true },
  });
  if (branch?.id) return branch.id;
  return null;
}

/** True if user can switch branch (global admins only). */
export function canSwitchBranch(role: string | undefined): boolean {
  return !!role && GLOBAL_ADMIN_ROLES.includes(role);
}

/** True if user is branch-scoped (sees only one branch). */
export function isBranchScopedRole(role: string | undefined): boolean {
  return !!role && BRANCH_SCOPED_ROLES.includes(role);
}

export async function getDefaultBranchId(): Promise<string | null> {
  const first = await prisma.branch.findFirst({
    where: { isActive: true },
    orderBy: { type: "asc" },
  });
  return first?.id ?? null;
}
