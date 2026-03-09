import React from "react";
import prisma from "@/prisma/client";
import AdminRegisterForm from "../../add/_components/AdminRegisterForm";
import { INSTITUTION_TO_SLUG } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

export default async function EditAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const admin = await prisma.admin.findUnique({
    where: { id },
    include: {
      users: {
        select: { id: true, role: true, institution: true, branchId: true },
      },
    },
  });

  if (!admin) {
    return <div className="p-4 text-destructive">Admin not found.</div>;
  }

  const user = admin.users[0];
  const institutionSlug: InstitutionSlug | undefined =
    user?.institution != null
      ? INSTITUTION_TO_SLUG[user.institution]
      : undefined;

  return (
    <div>
      <AdminRegisterForm
        admin={admin}
        user={
          user
            ? {
                role: user.role,
                institution: user.institution ?? undefined,
                branchId: user.branchId ?? undefined,
                institutionSlug,
              }
            : undefined
        }
      />
    </div>
  );
}