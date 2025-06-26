import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { randomUUID } from "crypto";
import prisma from "@/prisma/client";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


/**
 * Generates a unique receipt number for fee payments
 */
export async function generateReceiptNumber(): Promise<string> {
  const date = new Date();
  const yearMonth = format(date, "yyMM");
  const randomSuffix = Math.floor(100000 + Math.random() * 900000); // 6-digit random
  const receiptNumber = `RCP-${yearMonth}-${randomSuffix}`;
  
  // Check if this receipt number already exists
  const existingReceipt = await prisma.fee.findFirst({
    where: {
      receiptNumber,
    },
  });
  
  if (existingReceipt) {
    // If exists, try again with recursion
    return generateReceiptNumber();
  }
  
  return receiptNumber;
}

/**
 * Generates a unique invoice number
 * @param studentId The student's ID to include in the invoice number
 */
export async function generateInvoiceNumber(studentId: string): Promise<string> {
  const date = new Date();
  const yearMonth = format(date, "yyMM");
  const studentPrefix = studentId ? studentId.substring(0, 4).toUpperCase() : "STUD";
  const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit random
  const invoiceNumber = `INV-${yearMonth}-${studentPrefix}-${randomSuffix}`;
  
  // Check if this invoice number already exists
  const existingInvoice = await prisma.invoice.findFirst({
    where: {
      invoiceNumber,
    },
  });
  
  if (existingInvoice) {
    // If exists, try again with recursion
    return generateInvoiceNumber(studentId);
  }
  
  return invoiceNumber;
}

/**
 * Calculates due date for a fee based on frequency
 */
export function calculateDueDate(startDate: Date, frequency: string): Date {
  const date = new Date(startDate);
  
  switch (frequency.toLowerCase()) {
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
    case 'quarterly':
      date.setMonth(date.getMonth() + 3);
      break;
    case 'annually':
      date.setFullYear(date.getFullYear() + 1);
      break;
    case 'one-time':
    default:
      // Due date is the same as start date for one-time payments
      break;
  }
  
  return date;
}