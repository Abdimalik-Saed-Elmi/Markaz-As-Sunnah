import { z } from "zod";

// Base schema for subject fields
const subjectBaseSchema = z.object({
  subjectName: z
    .string()
    .min(1, "Subject name is required")
    .max(100, "Subject name cannot exceed 100 characters"),
  subjectCode: z
    .string()
    .optional(),
  curriculum: z
    .string()
    .optional(),
});

// Schema for creating a new subject
export const createSubjectSchema = subjectBaseSchema;

// Schema for updating a subject (all fields optional except id)
export const updateSubjectSchema = subjectBaseSchema.partial().extend({
  id: z.string().min(1, "Subject ID is required"),
});

// Schema for getting or deleting a subject by ID
export const subjectIdSchema = z.object({
  id: z.string().min(1, "Subject ID is required"),
});

// Type definitions based on schemas
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
export type SubjectIdInput = z.infer<typeof subjectIdSchema>;
