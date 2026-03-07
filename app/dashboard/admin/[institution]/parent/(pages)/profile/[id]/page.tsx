import React from "react";
import prisma from "@/prisma/client";
import ParentProfileView from "../_components/ParentProfileView";

export default async function ParentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parent = await prisma.parent.findUnique({
    where: { id },
    include: { students: true },
  });
  if (!parent) {
    return (
      <div className="p-6">
        <p>Parent not found.</p>
      </div>
    );
  }
  return (
    <div>
      <ParentProfileView parent={parent} />
    </div>
  );
}