import type { Session } from "next-auth";

/** Roles that can access admin API routes (matches Prisma UserRole admin variants). */
export const ADMIN_API_ROLES = [
  "admin",
  "superAdmin",
  "GLOBAL_SUPER_ADMIN",
  "BRANCH_SUPER_ADMIN",
  "BRANCH_ADMIN",
  "branchAdmin",
] as const;

/** Roles that can access staff-management APIs (admins + HR). HR is cross-institution and cannot access settings/sponsors/finance. */
export const STAFF_MANAGEMENT_ROLES = [...ADMIN_API_ROLES, "hr"] as const;

/** Roles that can access finance/money APIs (donations, expenses, reports). */
export const FINANCE_API_ROLES = [
  ...ADMIN_API_ROLES,
  "financier",
  "financeManager", // alias used in sidebar
] as const;

export function isAdminSession(session: Session | null): boolean {
  if (!session?.user?.role) return false;
  const role = session.user.role as string;
  return (ADMIN_API_ROLES as readonly string[]).includes(role);
}

/** True for admin or HR; use for staff-related routes (users, teachers, parents, financiers, branches). */
export function isStaffManagementSession(session: Session | null): boolean {
  if (!session?.user?.role) return false;
  const role = session.user.role as string;
  return (STAFF_MANAGEMENT_ROLES as readonly string[]).includes(role);
}

export function isFinanceAllowed(session: Session | null): boolean {
  if (!session?.user?.role) return false;
  const role = session.user.role as string;
  return (FINANCE_API_ROLES as readonly string[]).includes(role);
}
