import { z } from "zod";

export const assignFeeSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  amount: z.number().min(0, "Amount must be positive"),
  term: z.string().min(1, "Term is required"),
  effectiveFrom: z.string().min(1, "Effective from date is required"),
  effectiveTo: z.string().optional(),
});

export const generateFeeSchema = z.object({
  term: z.string().min(1, "Term is required"),
  frequency: z.enum(["TERM", "MONTH"]),
  dueDate: z.string().min(1, "Due date is required"),
}); 