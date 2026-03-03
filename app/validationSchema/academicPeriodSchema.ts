import { z } from "zod";

export const academicPeriodStatusEnum = z.enum(["ACTIVE", "COMPLETED", "UPCOMING", "ARCHIVED"]);

export const updateAcademicPeriodSchema = z.object({
  academicYear: z.string().min(1).optional(),
  term: z.string().min(1).optional(),
  status: academicPeriodStatusEnum.optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const academicPeriodIdSchema = z.object({
  id: z.string().min(1, "Period ID is required"),
});

export type UpdateAcademicPeriodInput = z.infer<typeof updateAcademicPeriodSchema>;
