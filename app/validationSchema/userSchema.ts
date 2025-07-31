import { z } from "zod";

// Base schema for user fields
const userBaseSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    role: z.enum(["admin", "teacher", "student", "financier", "parent", "sponsor"]),
    image: z.string().url("Invalid URL").optional(),
    studentId: z.string().optional(),
    teacherId: z.string().optional(),
    adminId: z.string().optional(),
    parentId: z.string().optional(),
    financeManagerId: z.string().optional(),
});

// Schema for creating a new user
export const createUserSchema = userBaseSchema.extend({
    role: z.enum(["admin", "teacher", "student", "financier", "parent", "sponsor"]),
});

// Schema for updating a user (all fields optional except id)
export const updateUserSchema = userBaseSchema.partial().extend({
    id: z.string().min(1, "User ID is required"),
});

// Schema for getting or deleting a user by ID
export const userIdSchema = z.object({
    id: z.string().min(1, "User ID is required"),
});

// Type definitions based on schemas
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserIdInput = z.infer<typeof userIdSchema>;
