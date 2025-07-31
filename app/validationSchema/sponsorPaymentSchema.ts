import * as z from "zod";

// Sponsor payment creation schema
export const sponsorPaymentSchema = z.object({
  sponsorStudentId: z.string().min(1, "Sponsor-student relationship is required"),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  paymentDate: z.string().min(1, "Payment date is required"),
  paymentMethod: z.enum([
    "CASH",
    "BANK_TRANSFER", 
    "CHECK",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "MOBILE_MONEY",
    "OTHER"
  ], { required_error: "Payment method is required" }),
  referenceNumber: z.string().optional(),
  description: z.string().optional(),
  status: z.enum([
    "PENDING",
    "COMPLETED",
    "FAILED",
    "CANCELLED",
    "REFUNDED"
  ]).default("COMPLETED"),
  receiptUrl: z.string().url().optional().or(z.literal("")),
});

// Sponsor payment update schema
export const sponsorPaymentUpdateSchema = z.object({
  amount: z.number().min(0.01, "Amount must be greater than 0").optional(),
  paymentDate: z.string().min(1, "Payment date is required").optional(),
  paymentMethod: z.enum([
    "CASH",
    "BANK_TRANSFER", 
    "CHECK",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "MOBILE_MONEY",
    "OTHER"
  ]).optional(),
  referenceNumber: z.string().optional(),
  description: z.string().optional(),
  status: z.enum([
    "PENDING",
    "COMPLETED",
    "FAILED",
    "CANCELLED",
    "REFUNDED"
  ]).optional(),
  receiptUrl: z.string().url().optional().or(z.literal("")),
});

// Sponsor payment filter schema
export const sponsorPaymentFilterSchema = z.object({
  sponsorStudentId: z.string().optional(),
  sponsorId: z.string().optional(),
  studentId: z.string().optional(),
  status: z.enum([
    "PENDING",
    "COMPLETED",
    "FAILED",
    "CANCELLED",
    "REFUNDED"
  ]).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
});

// Sponsor payment summary schema
export const sponsorPaymentSummarySchema = z.object({
  sponsorId: z.string().optional(),
  studentId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}); 