/**
 * Role-based path allowlist for dashboard routes.
 * Used by middleware to return 403 (not 404) on role mismatch.
 */
export const DASHBOARD_PATH_PREFIXES: Record<string, string[]> = {
  admin: ["/dashboard/admin"],
  GLOBAL_SUPER_ADMIN: ["/dashboard/admin"],
  BRANCH_SUPER_ADMIN: ["/dashboard/admin"],
  BRANCH_ADMIN: ["/dashboard/admin"],
  branchAdmin: ["/dashboard/admin"],
  hr: ["/dashboard/admin"],
  teacher: ["/dashboard/teacher"],
  student: ["/dashboard/student"],
  parent: ["/dashboard/parent"],
  financier: ["/dashboard/admin/finance", "/dashboard/admin/donations", "/dashboard/admin/reports/finance", "/dashboard/admin/reports/donations"],
  sponsor: ["/dashboard/admin", "/dashboard/sponsor"],
};

export function isPathAllowedForRole(pathname: string, role: string | undefined): boolean {
  if (!role) return false;
  const prefixes = DASHBOARD_PATH_PREFIXES[role];
  if (!prefixes) return false;
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));
}
