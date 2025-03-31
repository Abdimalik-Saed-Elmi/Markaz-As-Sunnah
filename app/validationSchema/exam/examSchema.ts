import { z } from "zod";

// Base schema for exam fields
const examBaseSchema = z.object({
  name: z.string().min(3, "Exam name must be at least 3 characters"),
  description: z.string().optional(),
  examTypeId: z.string().min(1, "Exam type is required"),
  startDate: z.date({ required_error: "Start date is required" }),
  endDate: z.date().optional(),
  status: z.enum(["DRAFT", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "PUBLISHED", "ARCHIVED"]),
  classrooms: z.union([
    z.literal("all"),
    z.array(z.string()).min(1, "At least one classroom must be selected")
  ]),
  maxScore: z.number().min(0).max(1000),
  passingScore: z.number().min(0).max(1000)
});

// Schema for creating a new exam
export const createExamSchema = examBaseSchema;

// Schema for updating an exam (all fields optional except id)
export const updateExamSchema = examBaseSchema.partial().extend({
  id: z.string().min(1, "Exam ID is required"),
});

// Schema for getting or deleting an exam by ID
export const examIdSchema = z.object({
  id: z.string().min(1, "Exam ID is required"),
});

// Type definitions based on schemas
export type CreateExamInput = z.infer<typeof createExamSchema>;
export type UpdateExamInput = z.infer<typeof updateExamSchema>;
export type ExamIdInput = z.infer<typeof examIdSchema>;
