import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const prisma = (globalThis as typeof globalThis & { prisma?: PrismaClient }).prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") (globalThis as typeof globalThis & { prisma?: PrismaClient }).prisma = prisma;

export default prisma;
