import { z } from 'zod';

const parentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
});

const studentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.string().min(1, "Gender is required"),
  address: z.string().optional(),
  admissionDate: z.string().min(1, "Admission date is required"),
  phone: z.string().optional(),
  email: z.string().email("Invalid email address").optional(),
});

export const multiStudentSchema = z.object({
  parent: parentSchema,
  students: z.array(studentSchema).min(1, "At least one student is required"),
});