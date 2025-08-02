import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/prisma/client";
import { z } from "zod";

export const AuthOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "ABC@example.com" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials, req) => {
        if (!credentials) return null;

        // Input validation 
        const schema = z.object({
          email: z.string().email(),
          password: z.string().min(3),
        });

        const parsed = schema.safeParse(credentials);
        if (!parsed.success) {
          throw new Error("Invalid input");
        }

        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user) {
          throw new Error("Invalid email or password");
        }

        const currentTime = new Date();

        // Lockout mechanism
        if (user.lockoutUntil && currentTime < user.lockoutUntil) {
          throw new Error(
            `Account locked. Try again after ${user.lockoutUntil.toLocaleTimeString()}`
          );
        }

        const isValidPassword = await bcrypt.compare(password, user.password!);

        if (!isValidPassword) {
          const failedAttempts = user.failedAttempts + 1;
          const lockoutUntil =
            failedAttempts >= 5
              ? new Date(currentTime.getTime() + 15 * 60 * 1000)
              : null;

          await prisma.user.update({
            where: { email },
            data: {
              failedAttempts,
              lockoutUntil,
            },
          });

          if (lockoutUntil) {
            throw new Error("Too many failed attempts. Try again in 15 minutes.");
          } else {
            throw new Error("Invalid email or password");
          }
        }

        // Reset failed attempts
        await prisma.user.update({
          where: { email },
          data: {
            failedAttempts: 0,
            lockoutUntil: null,
          },
        });

        // Return a User object with non-nullable fields
        // Ensure role is one of the allowed values
        const role = user.role as "admin" | "superAdmin" | "employee" | "finance_manager" | "student" | "parent";
        return {
          id: user.id,
          email: user.email!, // Ensure email is non-null
          role, // Cast to allowed role types
        };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.user = {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (token.user) {
        session.user = token.user as { id: string; email: string; role: "superAdmin" | "admin" | "employee" | "finance_manager" | "student" };
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 2 * 60 * 60,
  },
  adapter: PrismaAdapter(prisma),
  pages: {
    signIn: "/auth/sign-in",
  },
};

export default AuthOptions;