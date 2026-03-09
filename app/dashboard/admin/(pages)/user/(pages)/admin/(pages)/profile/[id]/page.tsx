import React from "react";
import prisma from "@/prisma/client";
import AdminProfile from "../_components/AdminProfile";

export default async function AdminProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const admin = await prisma.admin.findUnique({
    where: { id },
    include: {
      users: {
        include: {
          branch: { select: { id: true, name: true, type: true } },
        },
      },
    },
  });

  if (!admin) {
    return (
      <div className="p-6 text-destructive">Admin not found.</div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <AdminProfile admin={admin} />
    </div>
  );
}