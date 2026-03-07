import { notFound } from "next/navigation";
import { isValidInstitutionSlug, getBranchIdForInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";
import { InstitutionDashboard } from "./InstitutionDashboard";

export default async function InstitutionPage({
  params,
}: {
  params: Promise<{ institution: string }>;
}) {
  const { institution } = await params;
  if (!isValidInstitutionSlug(institution)) notFound();
  const slug = institution as InstitutionSlug;
  const branchId = await getBranchIdForInstitution(slug);
  if (!branchId) notFound();
  return <InstitutionDashboard slug={slug} branchId={branchId} />;
}
