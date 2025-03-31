import { z } from "zod";

// Base schema for StudentClassroom fields
const studentClassroomBaseSchema = z.object({
    studentId: z.string().min(1, "Student ID is required"),
    classroomId: z.string().min(1, "Classroom ID is required"),
    enrolledAt: z.string().or(z.date()).optional(), // Optional, accept string or date
    });

// Schema for creating a new StudentClassroom
export const createStudentClassroomSchema = studentClassroomBaseSchema;

// Schema for updating a StudentClassroom (all fields optional except id)
export const updateStudentClassroomSchema = studentClassroomBaseSchema.partial().extend({
    id: z.string().min(1, "StudentClassroom ID is required"),
});

// Schema for getting or deleting a StudentClassroom by ID
export const studentClassroomIdSchema = z.object({
    id: z.string().min(1, "StudentClassroom ID is required"),
});

// Type definitions based on schemas
export type CreateStudentClassroomInput = z.infer<typeof createStudentClassroomSchema>;
export type UpdateStudentClassroomInput = z.infer<typeof updateStudentClassroomSchema>;
export type StudentClassroomIdInput = z.infer<typeof studentClassroomIdSchema>;
