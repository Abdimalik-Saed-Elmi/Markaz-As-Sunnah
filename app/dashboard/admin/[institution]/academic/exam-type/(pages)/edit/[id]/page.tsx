import React from 'react'
import prisma from '@/prisma/client';
import ExamTypeRegisterForm from '../../add/_components/ExamTypeRegisterForm';
const examTypeFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let examType;
  try {
    examType = await prisma.examType.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    examType == null
  }
  // Convert null to undefined if necessary
  if (examType == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <ExamTypeRegisterForm examType={examType} />
    </div>
  )
}

export default examTypeFormId