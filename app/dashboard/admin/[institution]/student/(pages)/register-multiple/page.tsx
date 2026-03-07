import React from "react";
import MultiStudentRegisterForm from "./_components/MultiStudentRegisterForm";
import { isValidInstitutionSlug } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

const RegisterMultipleStudentsPage = async ({
  params,
}: {
  params: Promise<{ institution: string }>;
}) => {
  const { institution } = await params;
  const institutionSlug = isValidInstitutionSlug(institution) ? (institution as InstitutionSlug) : null;
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Register Multiple Students</h1>
      <MultiStudentRegisterForm institutionSlug={institutionSlug} />
    </div>
  );
};

export default RegisterMultipleStudentsPage;