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

      // Admin - has access to everything
      if (userRole === "admin") {
        if (pathname.includes("/deleted")) {
          return NextResponse.redirect(new URL("/dashboard/admin", request.url));
        }
        return NextResponse.next();
      }

      // Teacher - limited access to teacher-specific features
      if (userRole === "teacher") {
        const allowedPaths = [
          "/dashboard/teacher",
          "/dashboard/teacher/attendance",
          "/dashboard/teacher/students",
          "/dashboard/teacher/progress",
          "/dashboard/teacher/exams",
        ];

        if (pathname.startsWith("/dashboard/teacher")) {
          return NextResponse.next();
        }

        return NextResponse.redirect(new URL("/dashboard/teacher", request.url));
      }

      // Financier - access to financial features
      if (userRole === "financier") {
        const allowedPaths = [
          "/dashboard/admin/finance",
          "/dashboard/admin/finance/fees",
          "/dashboard/admin/finance/payments",
          "/dashboard/admin/finance/sponsor-payments",
          "/dashboard/admin/finance/invoices",
          "/dashboard/admin/finance/discounts",
        ];

        if (pathname.startsWith("/dashboard/admin/finance")) {
          return NextResponse.next();
        }

        return NextResponse.redirect(new URL("/dashboard/admin/finance", request.url));
      }

      // Student - limited access to student-specific features
      if (userRole === "student") {
        if (pathname.startsWith("/dashboard/student")) {
          return NextResponse.next();
        }

        return NextResponse.redirect(new URL("/dashboard/student", request.url));
      }

      // Parent - limited access to parent-specific features
      if (userRole === "parent") {
        if (pathname.startsWith("/dashboard/parent")) {
          return NextResponse.next();
        }

        return NextResponse.redirect(new URL("/dashboard/parent", request.url));
      }

      // Sponsor - limited access to sponsor-specific features
      if (userRole === "sponsor") {
        if (pathname.startsWith("/dashboard/sponsor")) {
          return NextResponse.next();
        }

        return NextResponse.redirect(new URL("/dashboard/sponsor", request.url));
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