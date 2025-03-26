import { NextResponse } from "next/server";
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";

type User = {
  role: string;
};

export default withAuth(
  function middleware(request: NextRequestWithAuth) {
    const token = request.nextauth?.token;
    const pathname = request.nextUrl.pathname;

    // ✅ Allow access to the root path
    if (pathname === "/") {
      return NextResponse.next();
    }

    // ✅ If no token and the user is not on the login page, redirect to the login page
    if (!token && !pathname.startsWith("/auth/sign-in")) {
      return NextResponse.redirect(new URL("/auth/sign-in", request.url));
    }

    // ✅ If token exists and the user is trying to access the login page, redirect to the dashboard
    if (token && pathname.startsWith("/auth/sign-in")) {
      return NextResponse.redirect(new URL("/dashboard/admin", request.url));
    }

    // ✅ Check the user's role and redirect based on the path they are trying to access
    if (token) {
      const userRole = (token.user as User).role;

      // Super Admin
      if (userRole === "superAdmin") {
        return NextResponse.next();
      }

      // Admin
      if (userRole === "admin") {
        if (pathname.includes("/deleted")) {
          return NextResponse.redirect(new URL("/dashboard/admin", request.url));
        }
        return NextResponse.next();
      }

      // Finance Manager
      if (userRole === "finance_manager") {
        const allowedPaths = [
          "/dashboard/admin/payments",
          "/dashboard/admin/payments/add",
          "/dashboard/admin/finance-manager/expenses",
          "/dashboard/admin/finance-manager/expenses/add",
        ];

        if (pathname.startsWith("/dashboard/admin/payments/edit/") || pathname.startsWith("/dashboard/admin/finance-manager/expenses/edit/")) {
          // Allow access to /edit/[id] for payments and expenses
          return NextResponse.next();
        }

        if (!allowedPaths.includes(pathname)) {
          return NextResponse.redirect(new URL("/dashboard/admin/payments", request.url));
        }

        return NextResponse.next();
      }

      // Employee
      if (userRole === "employee") {
        const allowedPaths = [
          "/dashboard/admin/invoices",
          "/dashboard/admin/invoices/add",
          "/dashboard/admin/invoices/edit",
          "/dashboard/admin/invoices/view",
          "/dashboard/admin/reports/vendor-report",
          "/dashboard/admin/voyages",
          "/dashboard/admin/voyages/add"
        ];
        
        if (
          pathname.startsWith("/dashboard/admin/invoices/edit/") ||
          pathname.startsWith("/dashboard/admin/voyages/edit/") ||
          pathname.startsWith("/dashboard/admin/invoices/view/") 
        ) {
          // Allow access to /edit/[id] for invoices
          return NextResponse.next();
        }

        if (!allowedPaths.includes(pathname)) {
          return NextResponse.redirect(new URL("/dashboard/admin/invoices", request.url));
        }
        return NextResponse.next();
      }
    }

    // ✅ Allow the request to proceed if no specific role-based redirection is needed
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: () => true, // Ensure the token exists
    },
  }
);

// ✅ Ensure middleware applies to `/auth/sign-in` and `/dashboard` routes

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/auth/sign-in",
  ],
};