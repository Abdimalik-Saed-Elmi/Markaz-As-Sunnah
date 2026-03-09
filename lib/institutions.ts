import { BranchType, InstitutionType } from "@prisma/client";
import prisma from "@/prisma/client";

/** URL slugs for institution routes: /dashboard/admin/[institution]/... */
export const INSTITUTION_SLUGS = ["al-mehrah", "markaz-as-sunnah", "al-ixsaan"] as const;
export type InstitutionSlug = (typeof INSTITUTION_SLUGS)[number];

export function isValidInstitutionSlug(value: string): value is InstitutionSlug {
  return (INSTITUTION_SLUGS as readonly string[]).includes(value);
}

/** Slug ↔ InstitutionType enum (Prisma) */
export const SLUG_TO_INSTITUTION: Record<InstitutionSlug, InstitutionType> = {
  "al-mehrah": InstitutionType.AL_MEHRAH,
  "markaz-as-sunnah": InstitutionType.MARKAZ_AS_SUNNAH,
  "al-ixsaan": InstitutionType.AL_IXSAAN,
};

export const INSTITUTION_TO_SLUG: Record<InstitutionType, InstitutionSlug> = {
  [InstitutionType.AL_MEHRAH]: "al-mehrah",
  [InstitutionType.MARKAZ_AS_SUNNAH]: "markaz-as-sunnah",
  [InstitutionType.AL_IXSAAN]: "al-ixsaan",
};

/** Slug → BranchType (used to resolve branchId from the Branch table) */
export const INSTITUTION_BRANCH_TYPE: Record<InstitutionSlug, BranchType> = {
  "al-mehrah": BranchType.SCHOOL_BRANCH,
  "markaz-as-sunnah": BranchType.QURAAN_BRANCH,
  "al-ixsaan": BranchType.UNIVERSITY_BRANCH,
};

/** BranchType → slug (for resolving institution from branchId). */
export const BRANCH_TYPE_TO_SLUG: Record<BranchType, InstitutionSlug> = {
  [BranchType.SCHOOL_BRANCH]: "al-mehrah",
  [BranchType.QURAAN_BRANCH]: "markaz-as-sunnah",
  [BranchType.UNIVERSITY_BRANCH]: "al-ixsaan",
};

/** Resolve branchId → institution slug (for BRANCH_ADMIN redirect and sidebar). */
export async function getInstitutionSlugForBranchId(branchId: string | null): Promise<InstitutionSlug | null> {
  if (!branchId) return null;
  const branch = await prisma.branch.findUnique({
    where: { id: branchId, isActive: true },
    select: { type: true },
  });
  if (!branch) return null;
  return BRANCH_TYPE_TO_SLUG[branch.type] ?? null;
}

/** i18n label key per institution (sidebar display). */
export const INSTITUTION_LABEL_KEYS: Record<InstitutionSlug, string> = {
  "al-mehrah": "sidebar.institutionAlMehrah",
  "markaz-as-sunnah": "sidebar.institutionMarkazAsSunnah",
  "al-ixsaan": "sidebar.institutionAlIxsaan",
};

/** Dashboard wording variant: which set of labels to use (school / dugsi / university). */
export type InstitutionDashboardVariant = "school" | "dugsi" | "university";
export const INSTITUTION_DASHBOARD_VARIANT: Record<InstitutionSlug, InstitutionDashboardVariant> = {
  "al-mehrah": "dugsi",
  "markaz-as-sunnah": "school",
  "al-ixsaan": "university",
};

/** Resolve institution slug → branchId (cached per request via Prisma). */
export async function getBranchIdForInstitution(slug: InstitutionSlug): Promise<string | null> {
  const branchType = INSTITUTION_BRANCH_TYPE[slug];
  const branch = await prisma.branch.findFirst({
    where: { type: branchType, isActive: true },
    select: { id: true },
  });
  return branch?.id ?? null;
}

/** Get all branches keyed by institution slug. */
export async function getBranchesByInstitution(): Promise<Record<InstitutionSlug, string | null>> {
  const [a, b, c] = await Promise.all(
    INSTITUTION_SLUGS.map((slug) => getBranchIdForInstitution(slug))
  );
  return {
    "al-mehrah": a,
    "markaz-as-sunnah": b,
    "al-ixsaan": c,
  };
}

/** Build admin institution URL: /dashboard/admin/[slug]/... (subpath should start with /). When slug is null, returns /dashboard/admin/... (no institution). */
export function pathForAdminInstitution(slug: InstitutionSlug | null, subpath: string): string {
  const path = subpath.startsWith("/") ? subpath : `/${subpath}`;
  if (!slug) return `/dashboard/admin${path}`;
  return `/dashboard/admin/${slug}${path}`;
}
