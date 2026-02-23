import { NextResponse } from "next/server";
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";

type User = { role: string };

const ROLE_DASHBOARD: Record<string, string> = {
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

function getDashboardForRole(role: string | undefined): string {
  if (!role) return "/dashboard/admin";
  return ROLE_DASHBOARD[role] ?? "/dashboard/admin";
}

export default withAuth(
  function middleware(request: NextRequestWithAuth) {
    const token = request.nextauth?.token;
    const pathname = request.nextUrl.pathname;

    if (pathname === "/") return NextResponse.next();

    if (!token && !pathname.startsWith("/auth/")) {
      return NextResponse.redirect(new URL("/auth/sign-in", request.url));
    }

    if (token && pathname.startsWith("/auth/sign-in")) {
      const userRole = (token.user as User)?.role;
      return NextResponse.redirect(new URL(getDashboardForRole(userRole), request.url));
    }

    if (token) {
      const userRole = (token.user as User)?.role;

      if (["admin", "GLOBAL_SUPER_ADMIN", "BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"].includes(userRole)) {
        if (pathname.includes("/deleted")) {
          return NextResponse.redirect(new URL("/dashboard/admin", request.url));
        }
        return NextResponse.next();
      }

      if (userRole === "teacher") {
        if (pathname.startsWith("/dashboard/teacher")) return NextResponse.next();
        return NextResponse.redirect(new URL("/dashboard/teacher", request.url));
      }

      if (userRole === "financier") {
        if (pathname.startsWith("/dashboard/admin/finance") || pathname.startsWith("/dashboard/admin/donations")) {
          return NextResponse.next();
        }
        return NextResponse.redirect(new URL("/dashboard/admin/finance", request.url));
      }

      if (userRole === "student") {
        if (pathname.startsWith("/dashboard/student")) return NextResponse.next();
        return NextResponse.redirect(new URL("/dashboard/student", request.url));
      }

      if (userRole === "parent") {
        if (pathname.startsWith("/dashboard/parent")) return NextResponse.next();
        return NextResponse.redirect(new URL("/dashboard/parent", request.url));
      }

      if (userRole === "sponsor") {
        if (pathname.startsWith("/dashboard/sponsor")) return NextResponse.next();
        return NextResponse.redirect(new URL("/dashboard/admin", request.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: { authorized: () => true },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/auth/sign-in"],
};