import { z } from "zod";

// Base schema for classroom subject fields
const classroomSubjectBaseSchema = z.object({
    classroomId: z.string().min(1, "Classroom ID is required"),
    subjectId: z.string().min(1, "Subject ID is required"),
    teacherId: z.string().min(1, "Teacher ID is required"),
    schedule: z.string().optional(), // Allow empty strings and optional schedule
});

// Schema for creating a new classroom subject
export const createClassroomSubjectSchema = classroomSubjectBaseSchema;

// Schema for updating a classroom subject (all fields optional except id)
export const updateClassroomSubjectSchema = classroomSubjectBaseSchema.partial().extend({
    id: z.string().min(1, "Classroom Subject ID is required"),
});

// Schema for getting or deleting a classroom subject by ID
export const classroomSubjectIdSchema = z.object({
    id: z.string().min(1, "Classroom Subject ID is required"),
});

// Type definitions based on schemas
export type CreateClassroomSubjectInput = z.infer<typeof createClassroomSubjectSchema>;
export type UpdateClassroomSubjectInput = z.infer<typeof updateClassroomSubjectSchema>;
export type ClassroomSubjectIdInput = z.infer<typeof classroomSubjectIdSchema>;
