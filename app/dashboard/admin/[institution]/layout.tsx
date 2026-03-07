import { notFound } from "next/navigation";
import { isValidInstitutionSlug, getBranchIdForInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";
import { InstitutionBranchSync } from "./InstitutionBranchSync";
import { InstitutionSetupRequired } from "./InstitutionSetupRequired";

export default async function InstitutionLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ institution: string }>;
}) {
  const { institution } = await params;
  if (!isValidInstitutionSlug(institution)) notFound();

  const branchId = await getBranchIdForInstitution(institution as InstitutionSlug);

  if (!branchId) {
    return <InstitutionSetupRequired slug={institution as InstitutionSlug} />;
  }

  return (
    <>
      <InstitutionBranchSync branchId={branchId} />
      {children}
    </>
  );
}
