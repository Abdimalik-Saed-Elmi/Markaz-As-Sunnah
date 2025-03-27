import React from 'react'
import prisma from '@/prisma/client';
import StudentRegisterForm from '../../add/_components/StudentRegisterForm';
const studentFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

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
      <StudentRegisterForm student={student} />
    </div>
  )
}

export default studentFormId