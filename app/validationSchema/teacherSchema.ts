import { z } from "zod";
import { addressSchema, clanSchema, guarantorSchema, attachmentFieldsSchema } from "./sharedRegistration";

const EmploymentTypeEnum = z.enum(["fullTime", "partTime", "substitute", "specialNeeds"]);

// Base schema for teacher fields
const teacherBaseSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    dateOfBirth: z.coerce.date({
      required_error: "Date of birth is required",
      invalid_type_error: "Date of birth must be a valid date",
    }),
    gender: z.string().min(1, "Gender is required"),
    address: z.string().min(1, "Address is required"),
    phone: z.string().min(1, "Phone number is required"),
    email: z.string().email("Invalid email address"),
    employmentType: EmploymentTypeEnum,
    hireDate: z.coerce.date({
      required_error: "Hire date is required",
      invalid_type_error: "Hire date must be a valid date",
    }),
    profileImage: z.union([z.string(), z.null()]).optional(),
  })
  .merge(addressSchema)
  .merge(clanSchema)
  .merge(guarantorSchema)
  .merge(attachmentFieldsSchema);

// Schema for creating a new teacher
export const teacherSchema = teacherBaseSchema;

// Schema for updating a teacher (all fields optional except id)
export const updateTeacher = teacherBaseSchema.partial().extend({
    id: z.string().min(1, "Teacher ID is required"),
});

// Schema for getting or deleting a teacher by ID
export const teacherIdSchema = z.object({
    id: z.string().min(1, "Teacher ID is required"),
});

// Type definitions based on schemas
export type TeacherSchemaInput = z.infer<typeof teacherSchema>;
export type UpdateTeacherInput = z.infer<typeof updateTeacher>;
export type TeacherIdInput = z.infer<typeof teacherIdSchema>;