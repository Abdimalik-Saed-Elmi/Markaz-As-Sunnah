import React from "react";
import prisma from "@/prisma/client";
import { notFound } from "next/navigation";
import GradeProfile from "../_components/GradeProfile";

const gradeViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let grade;
  try {
    grade = await prisma.grade.findUnique({
      where: { id },
      include: { classrooms: true },
    });
  } catch (err) {
    console.error("Error fetching grade:", err);
    grade = null;
  }

  if (grade == null) {
    return notFound();
  }

  return (
    <div>
      <GradeProfile grade={grade} />
    </div>
  );
};

export default gradeViewId;