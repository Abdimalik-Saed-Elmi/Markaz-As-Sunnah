"use client";

import { usePathname } from "next/navigation";
import { isValidInstitutionSlug } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

/**
 * Returns the current institution slug from the URL when inside /dashboard/admin/[institution]/...
 * Use this in client components under [institution] to build correct links.
 */
export function useInstitutionSlug(): InstitutionSlug | null {
  const pathname = usePathname();
  const segments = pathname?.split("/") ?? [];
  const slug = segments[3]; // /dashboard/admin/[slug]/...
  return slug && isValidInstitutionSlug(slug) ? slug : null;
}
