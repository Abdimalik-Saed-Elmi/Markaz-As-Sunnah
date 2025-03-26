import { z } from "zod";

// Base schema for course fields
const courseBaseSchema = z.object({
    subjectId: z.string().min(1, "Subject ID is required"),
    classroomId: z.string().min(1, "Classroom ID is required"),
    teacherId: z.string().min(1, "Teacher ID is required"),
    schedule: z.string().optional(), // Schedule is optional
});

// Schema for creating a new course
export const createCourseSchema = courseBaseSchema;

// Schema for updating a course (all fields optional except id)
export const updateCourseSchema = courseBaseSchema.partial().extend({
    id: z.string().min(1, "Course ID is required"),
});

// Schema for getting or deleting a course by ID
export const courseIdSchema = z.object({
    id: z.string().min(1, "Course ID is required"),
});

// Type definitions based on schemas
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type CourseIdInput = z.infer<typeof courseIdSchema>;
