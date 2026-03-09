import { z } from 'zod'

const adminRoleEnum = z.enum(["admin", "GLOBAL_SUPER_ADMIN", "BRANCH_ADMIN", "hr"]);
const institutionSlugEnum = z.enum(["al-mehrah", "markaz-as-sunnah", "al-ixsaan"]);

const adminSchemaObject = z.object({
    name: z.string(),
    email: z.string()
    .min(1, { message: "This field has to be filled." })
    .email("This is not a valid email.")
    .max(255, { message: "This field has to be filled." }),
    phone: z.string().min(7, "phone must be at least 7 character").max(255, "phone should not be more than 255 characters"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: adminRoleEnum.optional().default("admin"),
    institutionSlug: institutionSlugEnum.optional(),
});

export const adminSchema = adminSchemaObject.refine((data) => data.role !== "BRANCH_ADMIN" || data.institutionSlug != null, {
    message: "Institution is required for Institution Admin (BRANCH_ADMIN).",
    path: ["institutionSlug"],
});

/** Form schema for editing admin (password optional; if provided, min 8 chars). */
export const adminEditFormSchema = adminSchemaObject
  .extend({
    password: z.union([z.literal(""), z.string().min(8, "Password must be at least 8 characters")]).optional().default(""),
  })
  .refine((data) => data.role !== "BRANCH_ADMIN" || data.institutionSlug != null, {
    message: "Institution is required for Institution Admin (BRANCH_ADMIN).",
    path: ["institutionSlug"],
  });

// Schema for updating a admin (all fields optional except id)
export const updatedAdminSchema = adminSchemaObject
  .partial()
  .extend({
    id: z.string().min(1, "admin ID is required"),
  })
  .refine(
    (data) => data.role !== "BRANCH_ADMIN" || data.institutionSlug != null,
    {
      message: "Institution is required for Institution Admin (BRANCH_ADMIN).",
      path: ["institutionSlug"],
    }
  );
// Create ID validation schema
export const adminIdSchema = z.object({
    id: z.string(),
});