import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    role: "admin" | "teacher" | "parent" | "student" | "financeManager";
  }

  interface Session {
    user: {
      id: string;
      email: string;
      role: "admin" | "teacher" | "parent" | "student" | "financeManager";
    };
  }
}