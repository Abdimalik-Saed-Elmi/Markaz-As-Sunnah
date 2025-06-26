import { z } from "zod";

// Fee Category Schemas
export const createFeeCategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  isRequired: z.boolean().optional(),
});

export const updateFeeCategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  description: z.string().optional(),
  isRequired: z.boolean().optional(),
});

// Fee Frequency Schemas
export const createFeeFrequencySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
});

export const updateFeeFrequencySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  description: z.string().optional(),
});

// Fee Schemas
export const createFeeSchema = z.object({
  studentId: z.string(),
  categoryId: z.string(),
  academicPeriodId: z.string(),
  amount: z.number().positive("Amount must be positive"),
  term: z.string().optional(),
  dueDate: z.string().or(z.date()),
//   frequencyId: z.string().optional(),
  installments: z.enum(["FULL", "INSTALLMENT_1", "INSTALLMENT_2", "INSTALLMENT_3"]).optional(),
  description: z.string().optional(),
});

export const updateFeeSchema = z.object({
  categoryId: z.string().optional(),
  academicPeriodId: z.string().optional(),
  amount: z.number().positive("Amount must be positive").optional(),
  term: z.string().optional(),
  dueDate: z.string().or(z.date()).optional(),
  frequencyId: z.string().optional(),
  installments: z.enum(["FULL", "INSTALLMENT_1", "INSTALLMENT_2", "INSTALLMENT_3"]).optional(),
  description: z.string().optional(),
});

export const processPaymentSchema = z.object({
  feeId: z.string(),
  amount: z.number().positive("Amount must be positive"),
  paymentMethod: z.enum(["CASH", "MOBILE_PAYMENT", "BANK_TRANSFER", "CHEQUE"]),
  receiptNumber: z.string().optional(),
  referenceId: z.string().optional(),
  paidDate: z.string().or(z.date()).optional(),
  createdById: z.string().optional(),
});

// Invoice Schemas
export const createInvoiceSchema = z.object({
  studentId: z.string(),
  academicPeriodId: z.string(),
  issueDate: z.string().or(z.date()).optional(),
  dueDate: z.string().or(z.date()),
  feeIds: z.array(z.string()).optional(),
  totalAmount: z.number().positive("Total amount must be positive").optional(),
});

export const updateInvoiceSchema = z.object({
  issueDate: z.string().or(z.date()).optional(),
  dueDate: z.string().or(z.date()).optional(),
  totalAmount: z.number().positive("Total amount must be positive").optional(),
  status: z.enum(["PAID", "UNPAID", "PARTIAL", "OVERDUE", "CANCELLED"]).optional(),
});

// Discount Schemas
export const createDiscountSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  type: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]),
  value: z.number().positive("Value must be positive"),
  studentId: z.string(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional(),
});

export const updateDiscountSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  type: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]).optional(),
  value: z.number().positive("Value must be positive").optional(),
  startDate: z.string().or(z.date()).optional(),
  endDate: z.string().or(z.date()).optional(),
});

// Fee Assignment Schema (for bulk assignments)
export const assignFeeSchema = z.object({
  studentId: z.string(),
  amount: z.number().positive("Amount must be positive"),
  term: z.string(),
  effectiveFrom: z.string().or(z.date()),
  effectiveTo: z.string().or(z.date()).optional(),
});

export const bulkAssignFeeSchema = z.object({
  studentIds: z.array(z.string()),
  categoryId: z.string(),
  academicPeriodId: z.string(),
  amount: z.number().positive("Amount must be positive"),
  term: z.string().optional(),
  dueDate: z.string().or(z.date()),
  frequencyId: z.string().optional(),
  description: z.string().optional(),
});