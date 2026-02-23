import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    role: "superAdmin" | "admin" | "employee" | "finance_manager" | "student" | "parent";
  }

  interface Session {
    user: {
      id: string;
      email: string;
      role: "superAdmin" | "admin" | "employee" | "finance_manager" | "student" | "parent";
      branchId?: string | null;
    };
  }
}