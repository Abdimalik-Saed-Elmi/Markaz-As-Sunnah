import { NextResponse } from "next/server";
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { getDashboardForRole } from "@/lib/dashboardRoutes";
import { isPathAllowedForRole } from "@/lib/middlewareAuth";

type User = { role: string };

export default withAuth(
  function middleware(request: NextRequestWithAuth) {
    const token = request.nextauth?.token;
    const pathname = request.nextUrl.pathname;

    if (pathname === "/") return NextResponse.next();

    // Not authenticated: redirect to login (avoid protecting /auth/* to prevent loops)
    if (!token) {
      if (!pathname.startsWith("/auth/")) {
        return NextResponse.redirect(new URL("/auth/sign-in", request.url));
      }
      return NextResponse.next();
    }

    const userRole = (token.user as User)?.role;

    // Authenticated on auth page: redirect to role dashboard (no loop; we leave /auth)
    if (pathname.startsWith("/auth/")) {
      const dashboard = getDashboardForRole(userRole);
      return NextResponse.redirect(new URL(dashboard, request.url));
    }

    // Dashboard route: redirect to canonical dashboard first, then 403 on role mismatch
    if (pathname.startsWith("/dashboard/")) {
      const dashboard = getDashboardForRole(userRole);
      // Redirect to canonical dashboard to avoid wrong-area access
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
      // Admin: redirect /deleted to dashboard home
      if (["admin", "GLOBAL_SUPER_ADMIN", "BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"].includes(userRole) && pathname.includes("/deleted")) {
        return NextResponse.redirect(new URL("/dashboard/admin", request.url));
      }
      // Role mismatch: path not allowed for this role → 403 (not 404)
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