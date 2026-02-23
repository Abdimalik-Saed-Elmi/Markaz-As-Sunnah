import { z } from "zod";
import { addressSchema, clanSchema, guarantorSchema, attachmentFieldsSchema } from "./sharedRegistration";

// Base schema for student fields
const studentBaseSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    dateOfBirth: z.coerce.date({
      required_error: "Date of birth is required",
      invalid_type_error: "Date of birth must be a valid date",
    }),
    gender: z.string().min(1, "Gender is required"),
    address: z.string().min(1, "Address is required"),
    admissionDate: z.coerce.date({
      required_error: "Date of admission is required",
      invalid_type_error: "Date of admission must be a valid date",
    }),
    phone: z.string().optional(),
    email: z.string().email("Invalid email format").optional(),
    parentId: z.string().optional(),
    studentId: z.string().optional(),
    profilePicture: z.string().optional(),
    profilePictureId: z.string().optional(),
    profileImage: z.union([z.string(), z.null()]).optional(), // For image upload in base64 format
  })
  .merge(addressSchema)
  .merge(clanSchema)
  .merge(guarantorSchema)
  .merge(attachmentFieldsSchema);

// Schema for creating a new student
export const createStudentSchema = studentBaseSchema;

// Schema for updating a student (all fields optional except id)
export const updateStudentSchema = studentBaseSchema.partial().extend({
    id: z.string().min(1, "Student ID is required"),
});

// Schema for getting or deleting a student by ID
export const studentIdSchema = z.object({
    id: z.string().min(1, "Student ID is required"),
});

// Type definitions based on schemas
export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type StudentIdInput = z.infer<typeof studentIdSchema>;