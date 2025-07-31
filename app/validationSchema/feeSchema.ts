import { z } from "zod";

export const assignFeeSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  amount: z.number().min(0, "Amount must be positive").max(1000000, "Amount too large"),
  feeType: z.enum(["TUITION", "SCHOLARSHIP", "DISCOUNT", "SPECIAL_FEE"]).default("TUITION"),
  description: z.string().optional(),
  effectiveFrom: z.string().min(1, "Effective from date is required"),
  effectiveTo: z.string().optional(),
  isActive: z.boolean().default(true),
  academicPeriodId: z.string().min(1, "Academic period is required"),
}).refine(
  (data) => {
    if (data.effectiveTo) {
      const from = new Date(data.effectiveFrom);
      const to = new Date(data.effectiveTo);
      return to > from;
    }
    return true;
  },
  {
    message: "Effective to date must be after effective from date",
    path: ["effectiveTo"],
  }
);

export const generateFeeSchema = z.object({
  academicPeriodId: z.string().min(1, "Academic period is required"),
  frequency: z.enum(["MONTHLY", "QUARTERLY", "ANNUALLY"]),
  dueDate: z.string().min(1, "Due date is required"),
  categoryId: z.string().min(1, "Fee category is required"),
});

// Schema for bulk fee assignment
export const bulkAssignFeeSchema = z.object({
  studentIds: z.array(z.string()).min(1, "At least one student is required"),
  amount: z.coerce.number().min(0, "Amount must be positive"),
  feeType: z.enum(["TUITION", "SCHOLARSHIP", "DISCOUNT", "SPECIAL_FEE"]).default("TUITION"),
  description: z.string().optional(),
  effectiveFrom: z.string().min(1, "Effective from date is required"),
  effectiveTo: z.string().optional().nullable(),
  academicPeriodId: z.string().min(1, "Academic period is required"),
});

// Schema for fee queries
export const feeQuerySchema = z.object({
  studentId: z.string().optional(),
  feeType: z.enum(["TUITION", "SCHOLARSHIP", "DISCOUNT", "SPECIAL_FEE"]).optional(),
  academicPeriodId: z.string().optional(),
  isActive: z.enum(["true", "false"]).optional(),
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 50),
}); 