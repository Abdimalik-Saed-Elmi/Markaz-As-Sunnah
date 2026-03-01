import { z } from "zod";

const accountNumberRegex = /^\d{5,20}$/;
const mobileRegex = /^[\d\s+()-]{8,20}$/;

export const supportFormSchema = z
  .object({
    branch: z.string().optional(),
    debitAccountName: z
      .string()
      .min(1, "Account name is required")
      .max(200, "Account name is too long"),
    debitAccountNumber: z
      .string()
      .min(1, "Account number is required")
      .regex(accountNumberRegex, "Account number must be 5–20 digits only"),
    debitMobileNumber: z
      .string()
      .min(1, "Mobile number is required")
      .regex(mobileRegex, "Enter a valid mobile number (8–20 characters)"),
    amountInFigures: z
      .string()
      .min(1, "Amount is required")
      .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, "Amount must be a positive number"),
    amountInWords: z
      .string()
      .min(1, "Amount in words is required")
      .max(500, "Amount in words is too long"),
    frequency: z.enum(["monthly", "annually", "open"], {
      required_error: "Please select a payment frequency",
    }),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional(),
    creditAccountName: z.string().max(200, "Account name is too long").optional(),
    creditAccountNumber: z.string().max(20).optional(),
    creditPurposeOfPayment: z.string().max(300, "Purpose is too long").optional(),
  })
  .refine(
    (data) => {
      if (data.frequency === "open") return true;
      if (!data.endDate?.trim()) return false;
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start;
    },
    { message: "End date is required and must be on or after start date", path: ["endDate"] }
  )
  .refine(
    (data) => {
      const n = data.creditAccountNumber?.trim();
      if (!n) return true;
      return /^\d{5,20}$/.test(n);
    },
    { message: "Credit account number must be 5–20 digits", path: ["creditAccountNumber"] }
  );

export type SupportFormValues = z.infer<typeof supportFormSchema>;
