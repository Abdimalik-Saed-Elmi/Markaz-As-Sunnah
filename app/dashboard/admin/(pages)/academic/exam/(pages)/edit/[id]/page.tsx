import React from 'react'
import prisma from '@/prisma/client';
import ExamRegisterForm from '../../add/_components/ExamRegisterForm';
const examFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let exam;
  try {
    exam = await prisma.exam.findUnique({ 
      where: { id: id },
      include: {
        AcademicPeriod: true,
      }
     });
  } catch (err) {
    console.error('error', err);
    exam == null
  }
  // Convert null to undefined if necessary
  if (exam == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <ExamRegisterForm exam={exam} />
    </div>
  )
}

export default examFormId