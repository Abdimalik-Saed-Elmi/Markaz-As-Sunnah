import React from 'react'
import prisma from '@/prisma/client';
import GradeRegisterForm from '../../add/_components/GradeRegisterForm';
const gradeFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let grade;
  try {
    grade = await prisma.grade.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    grade == null
  }
  // Convert null to undefined if necessary
  if (grade == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <GradeRegisterForm grade={grade} />
    </div>
  )
}

export default gradeFormId