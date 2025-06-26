import { z } from "zod";

// Helper schema for validating date strings
const dateStringSchema = z.string().refine((date) => !isNaN(Date.parse(date)), {
  message: "Invalid date format",
});

// Base schema for exam fields that can be used in both create and update
const examBaseSchema = z.object({
  name: z.string().min(3, "Exam name must be at least 3 characters"),
  description: z.string().optional(),
  examTypeId: z.string().min(1, "Exam type is required"),
  status: z.enum(["DRAFT", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "PUBLISHED", "ARCHIVED"]),
  classrooms: z.union([
    z.literal("all"),
    z.array(z.string()).min(1, "At least one classroom must be selected")
  ]),
  // These are used for ExamSubject records, not directly on Exam
  maxScore: z.number().min(0).max(1000).optional(),
  passingScore: z.number().min(0).max(1000).optional(),
  academicYear: z.string().min(1, "Academic year is required"),
  academicPeriodId: z.string().min(1, "Academic period is required"),
});

// Schema for creating a new exam
export const createExamSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  examTypeId: z.string().min(1, "Exam type is required"),
  startDate: dateStringSchema,
  endDate: dateStringSchema.optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "COMPLETED"]).default("DRAFT"),
  classrooms: z.union([z.string(), z.array(z.string())]),
  maxScore: z.number().min(0).max(100).default(100),
  passingScore: z.number().min(0).max(100).default(40),
  academicYear: z.string().min(1, "Academic year is required"),
  academicPeriodId: z.string().min(1, "Academic period is required"),
});

// Schema for updating an exam (all fields optional except id)
export const updateExamSchema = examBaseSchema.partial().extend({
  id: z.string().min(1, "Exam ID is required"),
  // Allow date strings in update schema
  startDate: dateStringSchema.optional(),
  endDate: dateStringSchema.optional(),
});

// Schema for getting or deleting an exam by ID
export const examIdSchema = z.object({
  id: z.string().min(1, "Exam ID is required"),
});

// Type definitions based on schemas
export type CreateExamInput = z.infer<typeof createExamSchema>;
export type UpdateExamInput = z.infer<typeof updateExamSchema>;
export type ExamIdInput = z.infer<typeof examIdSchema>;
