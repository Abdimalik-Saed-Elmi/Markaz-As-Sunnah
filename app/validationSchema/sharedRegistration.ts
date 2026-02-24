import { z } from "zod";

// Address (optional 3-step: Region, District, Neighborhood)
export const addressSchema = z.object({
  addressRegion: z.string().optional(),
  addressDistrict: z.string().optional(),
  addressNeighborhood: z.string().optional(),
});

// Clan (optional: Clan, Sub-clan/Jufo, Lineage/Laf)
export const clanSchema = z.object({
  clanName: z.string().optional(),
  clanSub: z.string().optional(),
  clanLineage: z.string().optional(),
});

// Guarantor (optional toggle + fields)
export const guarantorSchema = z.object({
  hasGuarantor: z.boolean().optional().default(false),
  guarantorName: z.string().optional(),
  guarantorPhone: z.string().optional(),
  guarantorRelationship: z.string().optional(),
  guarantorAddress: z.string().optional(),
  guarantorIdNumber: z.string().optional(),
});

// Identity document type (no empty string; used in Select)
export const identityDocTypeEnum = z.enum([
  "PASSPORT",
  "NATIONAL_ID",
  "DRIVING_LICENSE",
  "OTHER",
]);

// One custom attachment: label + url (e.g. "Transcript", "https://..."). Both optional so empty rows don't fail validation; filter on submit.
export const otherAttachmentItemSchema = z.object({
  label: z.string().optional(),
  url: z.string().optional(),
});

// Plain object for merging into base schemas (no .refine), so .partial().extend() works
export const attachmentFieldsSchema = z.object({
  medicalCertificateUrl: z.string().optional(),
  identityDocUrl: z.string().optional(),
  identityDocType: identityDocTypeEnum.optional(),
  otherAttachments: z.array(otherAttachmentItemSchema).optional(),
});

// Attachments with conditional validation (use only where refine is needed, e.g. create)
export const attachmentSchema = attachmentFieldsSchema.refine(
  (data) => {
    const url = data.identityDocUrl?.trim();
    if (url && url.length > 0) return !!data.identityDocType;
    return true;
  },
  { message: "ID type is required when identity document is provided", path: ["identityDocType"] }
);

export type AddressInput = z.infer<typeof addressSchema>;
export type ClanInput = z.infer<typeof clanSchema>;
export type GuarantorInput = z.infer<typeof guarantorSchema>;
export type AttachmentInput = z.infer<typeof attachmentSchema>;
export type IdentityDocType = z.infer<typeof identityDocTypeEnum>;
