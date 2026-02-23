/**
 * Single source of truth for role -> dashboard path.
 * Use for redirects after login, middleware, and "Go to dashboard" links.
 */
export const ROLE_DASHBOARD: Record<string, string> = {
  admin: "/dashboard/admin",
  GLOBAL_SUPER_ADMIN: "/dashboard/admin",
  BRANCH_SUPER_ADMIN: "/dashboard/admin",
  BRANCH_ADMIN: "/dashboard/admin",
  branchAdmin: "/dashboard/admin",
  teacher: "/dashboard/teacher",
  student: "/dashboard/student",
  financier: "/dashboard/admin/finance",
  parent: "/dashboard/parent",
  sponsor: "/dashboard/admin",
};

export function getDashboardForRole(role: string | undefined): string {
  if (!role) return "/dashboard/admin";
  return ROLE_DASHBOARD[role] ?? "/dashboard/admin";
}
