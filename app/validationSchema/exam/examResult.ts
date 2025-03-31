import { z } from "zod";

// Base schema for exam result fields
const examResultBaseSchema = z.object({
    examSubjectId: z.string().min(1, "Exam subject is required"),
    studentId: z.string().min(1, "Student is required"),
    score: z.number().nonnegative("Score must be greater than or equal to 0"),
    grade: z.string().optional(),
    remarks: z.string().optional(),
    teacherId: z.string().min(1, "Teacher is required"),
});

// Schema for a single result (without examSubjectId)
const resultWithScoreSchema = z.object({
    studentId: z.string().min(1, "Student is required"),
    score: z.number().nonnegative("Score must be greater than or equal to 0"),
    grade: z.string().optional(),
    remarks: z.string().optional(),
});

// Schema for creating a new exam result
export const createExamResultSchema = examResultBaseSchema;

// Schema for creating multiple exam results at once
export const createMultipleExamResultsSchema = z.object({
    examSubjectId: z.string().min(1, "Exam subject is required"),
    teacherId: z.string().min(1, "Teacher is required"),
    results: z.array(resultWithScoreSchema)
        .min(1, "At least one result must be provided"),
});

// Schema for updating an exam result
export const updateExamResultSchema = examResultBaseSchema.partial().extend({
    id: z.string().min(1, "Exam Result ID is required"),
});

// Schema for getting or deleting an exam result by ID
export const examResultIdSchema = z.object({
    id: z.string().min(1, "Exam Result ID is required"),
});

// Type definitions based on schemas
export type CreateExamResultInput = z.infer<typeof createExamResultSchema>;
export type CreateMultipleExamResultsInput = z.infer<typeof createMultipleExamResultsSchema>;
export type UpdateExamResultInput = z.infer<typeof updateExamResultSchema>;
export type ExamResultIdInput = z.infer<typeof examResultIdSchema>;
