import { z } from 'zod'

export const financierSchema = z.object({
    name: z.string(),
    email: z.string()
    .min(1, { message: "This field has to be filled." })
    .email("This is not a valid email.")
    .max(255, { message: "This field has to be filled." }),
    phone: z.string().min(7, "phone must be at least 7 character").max(255, "phone should not be more than 255 characters"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

// Schema for updating a finance manager (all fields optional except id)
export const updatedFinancierSchema = financierSchema.partial().extend({
    id: z.string().min(1, "Finance manager ID is required"),
});
// Create ID validation schema
export const financierIdSchema = z.object({
    id: z.string(),
});


