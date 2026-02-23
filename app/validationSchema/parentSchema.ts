import { z } from "zod";

// Base schema for parent fields (basic only; no address/clan/guarantor/attachments)
const parentBaseSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().min(1, "Phone number is required"),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
  occupation: z.string().optional(),
});

// Schema for creating a new parent
export const createParentSchema = parentBaseSchema;

// Schema for updating a parent (all fields optional except id)
export const updateParentSchema = parentBaseSchema.partial().extend({
    id: z.string().min(1, "Parent ID is required"),
});

// Schema for getting or deleting a parent by ID
export const parentIdSchema = z.object({
    id: z.string().min(1, "Parent ID is required"),
});

// Type definitions based on schemas
export type CreateParentInput = z.infer<typeof createParentSchema>;
export type UpdateParentInput = z.infer<typeof updateParentSchema>;
export type ParentIdInput = z.infer<typeof parentIdSchema>;
