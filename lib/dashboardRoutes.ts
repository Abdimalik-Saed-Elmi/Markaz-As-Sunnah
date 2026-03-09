/**
 * Single source of truth for role -> dashboard path.
 * Use for redirects after login, middleware, and "Go to dashboard" links.
 * For BRANCH_ADMIN, pass session with institutionSlug to get institution-specific redirect.
 */
export const ROLE_DASHBOARD: Record<string, string> = {
  admin: "/dashboard/admin",
  GLOBAL_SUPER_ADMIN: "/dashboard/admin",
  BRANCH_SUPER_ADMIN: "/dashboard/admin",
  BRANCH_ADMIN: "/dashboard/admin",
  branchAdmin: "/dashboard/admin",
  hr: "/dashboard/admin",
  teacher: "/dashboard/teacher",
  student: "/dashboard/student",
  financier: "/dashboard/admin/finance",
  parent: "/dashboard/parent",
  sponsor: "/dashboard/admin",
};

export type SessionForRedirect = { user?: { role?: string; institutionSlug?: string } } | null;

export function getDashboardForRole(role: string | undefined, session?: SessionForRedirect): string {
  if (!role) return "/dashboard/admin";
  if (role === "BRANCH_ADMIN" && session?.user?.institutionSlug)
    return `/dashboard/admin/${session.user.institutionSlug}`;
  return ROLE_DASHBOARD[role] ?? "/dashboard/admin";
}
