import React from "react";
import prisma from "@/prisma/client";
import { notFound } from "next/navigation";
import GradeRegisterForm from "../../add/_components/GradeRegisterForm";

const gradeFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let grade;
  try {
    grade = await prisma.grade.findUnique({ where: { id } });
  } catch (err) {
    console.error("Error fetching grade:", err);
    grade = null;
  }

  if (grade == null) {
    return notFound();
  }

  return (
    <div>
      <GradeRegisterForm grade={grade} />
    </div>
  );
};

export default gradeFormId;