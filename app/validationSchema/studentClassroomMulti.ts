import { z } from "zod";

// Base schema for StudentClassroom fields
const MultiStudentClassroomBaseSchema = z.object({
    studentId: z.array(z.string().min(1, "Student ID is required"))
        .min(1, "At least one student must be selected"),
    classroomId: z.string().min(1, "Classroom ID is required"),
    enrolledAt: z.string().or(z.date()).optional(), // Optional, accept string or date
});

// Schema for creating a new StudentClassroom
export const createStudentsClassroomSchema = MultiStudentClassroomBaseSchema;

// Schema for updating a StudentClassroom (all fields optional except id)
export const updateStudentClassroomSchema = MultiStudentClassroomBaseSchema.partial().extend({
    id: z.string().min(1, "StudentClassroom ID is required"),
});

// Schema for getting or deleting a StudentClassroom by ID
export const studentClassroomIdSchema = z.object({
    id: z.string().min(1, "StudentClassroom ID is required"),
});

// Type definitions based on schemas
export type CreateStudentClassroomInput = z.infer<typeof createStudentsClassroomSchema>;
export type UpdateStudentClassroomInput = z.infer<typeof updateStudentClassroomSchema>;
export type StudentClassroomIdInput = z.infer<typeof studentClassroomIdSchema>;
