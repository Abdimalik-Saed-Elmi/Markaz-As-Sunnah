import { z } from 'zod'

export const financeManagerSchema = z.object({
    name: z.string(),
    email: z.string()
    .min(1, { message: "This field has to be filled." })
    .email("This is not a valid email.")
    .max(255, { message: "This field has to be filled." }),
    phone: z.string().min(7, "phone must be at least 7 character").max(255, "phone should not be more than 255 characters"),
});

// Schema for updating a finance manager (all fields optional except id)
export const updatedFinanceManagerSchema = financeManagerSchema.partial().extend({
    id: z.string().min(1, "Finance manager ID is required"),
});
// Create ID validation schema
export const financeManagerIdSchema = z.object({
    id: z.string(),
});


