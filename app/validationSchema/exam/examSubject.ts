import { z } from "zod";

// Base schema for exam subject fields
const examSubjectBaseSchema = z.object({
    examId: z.string().min(1, "Exam is required"),
    classroomSubjectId: z.string().min(1, "Subject is required"),
    maxScore: z.number().int().positive().default(100),
    passingScore: z.number().int().positive().default(40),
});

// Schema for a subject with scores (without examId)
const subjectWithScoreSchema = z.object({
    classroomSubjectId: z.string().min(1, "Subject is required"),
    maxScore: z.number().int().positive().default(100),
    passingScore: z.number().int().positive().default(40),
});

// Schema for creating a new exam subject
export const createExamSubjectSchema = examSubjectBaseSchema;

// Schema for creating multiple exam subjects at once
export const createMultipleExamSubjectsSchema = z.object({
    examId: z.string().min(1, "Exam is required"),
    subjects: z.array(subjectWithScoreSchema)
        .min(1, "At least one subject must be selected"),
});

// Schema for updating an exam subject (all fields optional except id)
export const updateExamSubjectSchema = examSubjectBaseSchema.partial().extend({
    id: z.string().min(1, "Exam Subject ID is required"),
});

// Schema for getting or deleting an exam subject by ID
export const examSubjectIdSchema = z.object({
    id: z.string().min(1, "Exam Subject ID is required"),
});

// Type definitions based on schemas
export type CreateExamSubjectInput = z.infer<typeof createExamSubjectSchema>;
export type CreateMultipleExamSubjectsInput = z.infer<typeof createMultipleExamSubjectsSchema>;
export type UpdateExamSubjectInput = z.infer<typeof updateExamSubjectSchema>;
export type ExamSubjectIdInput = z.infer<typeof examSubjectIdSchema>;
