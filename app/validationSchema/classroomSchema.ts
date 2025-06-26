import { z } from "zod";

// Base schema for classroom fields
const classroomBaseSchema = z.object({
    className: z.string().min(1, "Classroom name is required"),
    gradeId: z.string().min(1, "Grade ID is required"),
    academicPeriodId: z.string().optional(), // Optional field for academic period
});

// Schema for creating a new classroom
export const createClassroomSchema = classroomBaseSchema;

// Schema for updating a classroom (all fields optional except id)
export const updateClassroomSchema = classroomBaseSchema.partial().extend({
    id: z.string().min(1, "Classroom ID is required"),
});

// Schema for getting or deleting a classroom by ID
export const classroomIdSchema = z.object({
    id: z.string().min(1, "Classroom ID is required"),
});

// Type definitions based on schemas
export type CreateClassroomInput = z.infer<typeof createClassroomSchema>;
export type UpdateClassroomInput = z.infer<typeof updateClassroomSchema>;
export type ClassroomIdInput = z.infer<typeof classroomIdSchema>;
