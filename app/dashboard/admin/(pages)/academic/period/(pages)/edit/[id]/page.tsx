import React from "react";
import PeriodRegisterForm from "../../add/_components/CreateAcademicPeriod.tsx";
import { notFound } from "next/navigation";
import prisma from "@/prisma/client";

interface PageProps {
 params: Promise<{ id: string }>;
}


const EditAcademicPeriodPage = async ({ params }: PageProps) => {
  const { id } = await params;
  const period = await prisma.academicPeriod.findUnique({
    where: { id: id },
  });

  if (!period) {
    return notFound();
  }

  return <PeriodRegisterForm period={period} />;
};

export default EditAcademicPeriodPage;