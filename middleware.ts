import { NextResponse } from "next/server";
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { getDashboardForRole } from "@/lib/dashboardRoutes";
import { isPathAllowedForRole } from "@/lib/middlewareAuth";

type User = { role: string; branchId?: string; institutionSlug?: string };

const INSTITUTION_SLUG_PATTERN = /^\/dashboard\/admin\/(al-mehrah|markaz-as-sunnah|al-ixsaan)(\/|$)/;
const ACTIVE_BRANCH_COOKIE = "activeBranchId";

export default withAuth(
  function middleware(request: NextRequestWithAuth) {
    const token = request.nextauth?.token;
    const pathname = request.nextUrl.pathname;

    if (pathname === "/") return NextResponse.next();

    if (!token) {
      if (!pathname.startsWith("/auth/")) {
        return NextResponse.redirect(new URL("/auth/sign-in", request.url));
      }
      return NextResponse.next();
    }

    const userRole = (token.user as User)?.role;

    if (pathname.startsWith("/auth/")) {
      const sessionLike = token ? { user: { role: userRole, institutionSlug: (token as User).institutionSlug } } : undefined;
      const dashboard = getDashboardForRole(userRole, sessionLike);
      return NextResponse.redirect(new URL(dashboard, request.url));
    }

    if (pathname.startsWith("/dashboard/")) {
      if (userRole === "BRANCH_ADMIN") {
        const institutionSlug = (token as User)?.institutionSlug;
        const match = pathname.match(INSTITUTION_SLUG_PATTERN);
        const pathInstitution = match ? match[1] : null;
        if (institutionSlug) {
          if (!pathInstitution && pathname.startsWith("/dashboard/admin")) {
            return NextResponse.redirect(new URL(`/dashboard/admin/${institutionSlug}`, request.url));
          }
          if (pathInstitution && pathInstitution !== institutionSlug) {
            return NextResponse.redirect(new URL(`/dashboard/admin/${institutionSlug}`, request.url));
          }
        }
      }
      if (userRole === "teacher" && !pathname.startsWith("/dashboard/teacher")) {
        return NextResponse.redirect(new URL("/dashboard/teacher", request.url));
      }
      if (userRole === "financier" && !pathname.startsWith("/dashboard/admin/finance") && !pathname.startsWith("/dashboard/admin/donations") && !pathname.startsWith("/dashboard/admin/reports/finance") && !pathname.startsWith("/dashboard/admin/reports/donations")) {
        return NextResponse.redirect(new URL("/dashboard/admin/finance", request.url));
      }
      if (userRole === "student" && !pathname.startsWith("/dashboard/student")) {
        return NextResponse.redirect(new URL("/dashboard/student", request.url));
      }
      if (userRole === "parent" && !pathname.startsWith("/dashboard/parent")) {
        return NextResponse.redirect(new URL("/dashboard/parent", request.url));
      }
      if (userRole === "sponsor" && !pathname.startsWith("/dashboard/admin") && !pathname.startsWith("/dashboard/sponsor")) {
        return NextResponse.redirect(new URL("/dashboard/admin", request.url));
      }
      if (["admin", "GLOBAL_SUPER_ADMIN", "BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"].includes(userRole) && pathname.includes("/deleted")) {
        return NextResponse.redirect(new URL("/dashboard/admin", request.url));
      }
      if (!isPathAllowedForRole(pathname, userRole)) {
        return NextResponse.redirect(new URL("/forbidden", request.url));
      }
      return NextResponse.next();
    }

    return NextResponse.next();
  },
  {
    callbacks: { authorized: () => true },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
};