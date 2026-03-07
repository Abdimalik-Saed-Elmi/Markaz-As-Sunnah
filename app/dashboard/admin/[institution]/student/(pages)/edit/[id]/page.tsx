import React from "react";
import prisma from "@/prisma/client";
import StudentRegisterForm from "../../add/_components/StudentRegisterForm";
import { isValidInstitutionSlug } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

const studentFormId = async ({
  params,
}: {
  params: Promise<{ institution: string; id: string }>;
}) => {
  const { institution, id } = await params;
  const institutionSlug = isValidInstitutionSlug(institution) ? (institution as InstitutionSlug) : null;

  let student;
  try {
    student = await prisma.student.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    student == null
  }
  // Convert null to undefined if necessary
  if (student == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <StudentRegisterForm student={student} institutionSlug={institutionSlug} />
    </div>
  )
}

export default studentFormId