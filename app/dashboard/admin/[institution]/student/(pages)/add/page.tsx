import React from "react";
import StudentRegisterForm from "./_components/StudentRegisterForm";
import { isValidInstitutionSlug } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

const AddStudentPage = async ({
  params,
}: {
  params: Promise<{ institution: string }>;
}) => {
  const { institution } = await params;
  const institutionSlug = isValidInstitutionSlug(institution) ? (institution as InstitutionSlug) : null;
  return <StudentRegisterForm institutionSlug={institutionSlug} />;
};

export default AddStudentPage;
