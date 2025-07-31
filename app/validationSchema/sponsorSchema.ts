import * as z from "zod";

// Sponsor creation/update schema
export const sponsorSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 characters"),
  address: z.string().optional(),
  organization: z.string().optional(),
  sponsorType: z.enum(["INDIVIDUAL", "ORGANIZATION", "GOVERNMENT", "RELIGIOUS"]).default("INDIVIDUAL"),
  maxStudents: z.number().min(1).max(100).optional(),
  monthlyBudget: z.number().min(0).optional(),
  totalBudget: z.number().min(0).optional(),
  notes: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "TERMINATED"]).default("ACTIVE"),
});

// Sponsorship assignment schema
export const sponsorshipAssignmentSchema = z.object({
  sponsorId: z.string().min(1, "Sponsor is required"),
  studentId: z.string().min(1, "Student is required"),
  sponsorshipType: z.enum([
    "FULL_TUITION",
    "PARTIAL_TUITION", 
    "BOOKS_MATERIALS",
    "TRANSPORTATION",
    "MEALS",
    "FULL_SUPPORT"
  ]).default("FULL_TUITION"),
  monthlyAmount: z.number().min(0, "Monthly amount must be positive"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  notes: z.string().optional(),
  paymentMethod: z.string().optional(),
  paymentFrequency: z.enum([
    "WEEKLY",
    "MONTHLY", 
    "QUARTERLY",
    "SEMI_ANNUALLY",
    "ANNUALLY",
    "ONE_TIME"
  ]).default("MONTHLY"),
  nextPaymentDate: z.string().optional(),
});

// Sponsorship update schema
export const sponsorshipUpdateSchema = z.object({
  sponsorshipType: z.enum([
    "FULL_TUITION",
    "PARTIAL_TUITION", 
    "BOOKS_MATERIALS",
    "TRANSPORTATION",
    "MEALS",
    "FULL_SUPPORT"
  ]).optional(),
  monthlyAmount: z.number().min(0).optional(),
  endDate: z.string().optional(),
  status: z.enum([
    "ACTIVE",
    "PENDING",
    "SUSPENDED", 
    "COMPLETED",
    "TERMINATED",
    "EXPIRED"
  ]).optional(),
  notes: z.string().optional(),
  paymentMethod: z.string().optional(),
  paymentFrequency: z.enum([
    "WEEKLY",
    "MONTHLY", 
    "QUARTERLY",
    "SEMI_ANNUALLY",
    "ANNUALLY",
    "ONE_TIME"
  ]).optional(),
  nextPaymentDate: z.string().optional(),
  totalPaid: z.number().min(0).optional(),
});

// Sponsor search/filter schema
export const sponsorFilterSchema = z.object({
  search: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "TERMINATED"]).optional(),
  sponsorType: z.enum(["INDIVIDUAL", "ORGANIZATION", "GOVERNMENT", "RELIGIOUS"]).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
});

// Sponsorship filter schema
export const sponsorshipFilterSchema = z.object({
  sponsorId: z.string().optional(),
  studentId: z.string().optional(),
  status: z.enum([
    "ACTIVE",
    "PENDING",
    "SUSPENDED", 
    "COMPLETED",
    "TERMINATED",
    "EXPIRED"
  ]).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
}); 