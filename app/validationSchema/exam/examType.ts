import { z } from "zod";

// Base schema for exam type fields
const examTypeBaseSchema = z.object({
  typeName: z
    .string()
    .min(1, "Exam type name is required")
    .max(100, "Exam type name cannot exceed 100 characters"),
  description: z.string().optional(),
  weight: z.number().optional(),
});

// Schema for creating a new exam type
export const createExamTypeSchema = examTypeBaseSchema;

// Schema for updating an exam type (all fields optional except id)
export const updateExamTypeSchema = examTypeBaseSchema.partial().extend({
  id: z.string().min(1, "Exam type ID is required"),
});

// Schema for getting or deleting an exam type by ID
export const examTypeIdSchema = z.object({
  id: z.string().min(1, "Exam type ID is required"),
});

// Type definitions based on schemas
export type CreateExamTypeInput = z.infer<typeof createExamTypeSchema>;
export type UpdateExamTypeInput = z.infer<typeof updateExamTypeSchema>;
export type ExamTypeIdInput = z.infer<typeof examTypeIdSchema>;
