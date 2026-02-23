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

export function isAdminSession(session: Session | null): boolean {
  if (!session?.user?.role) return false;
  const role = session.user.role as string;
  return (ADMIN_API_ROLES as readonly string[]).includes(role);
}
