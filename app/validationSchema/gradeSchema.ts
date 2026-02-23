import { z } from "zod";

// Base schema for grade fields
const gradeBaseSchema = z.object({
    gradeName: z.string().min(1, "Grade name is required"),
    unitId: z.string().optional().nullable(), // InstitutionUnit: QURAAN, SCHOOL, UNIVERSITY
});

// Schema for creating a new grade
export const createGradeSchema = gradeBaseSchema;

// Schema for updating a grade (all fields optional except id)
export const updateGradeSchema = gradeBaseSchema.partial().extend({
    id: z.string().min(1, "Grade ID is required"),
});

// Schema for getting or deleting a grade by ID
export const gradeIdSchema = z.object({
    id: z.string().min(1, "Grade ID is required"),
});

// Type definitions based on schemas
export type CreateGradeInput = z.infer<typeof createGradeSchema>;
export type UpdateGradeInput = z.infer<typeof updateGradeSchema>;
export type GradeIdInput = z.infer<typeof gradeIdSchema>;
