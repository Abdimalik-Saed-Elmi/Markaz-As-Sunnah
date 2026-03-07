import React from "react";
import List from "./_components/List";
import { getBranchIdForInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

type Props = { params: Promise<{ institution: string }> };

export default async function AdminStudentPage({ params }: Props) {
  const { institution } = await params;
  const branchId = await getBranchIdForInstitution(institution as InstitutionSlug);
  return <List branchId={branchId} />;
}
