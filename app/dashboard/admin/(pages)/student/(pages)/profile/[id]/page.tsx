import React from 'react'
import prisma from '@/prisma/client';
import StudentRegisterForm from '../../add/_components/StudentRegisterForm';
import StudentProfile from '../_components/FinancierProfile';

const studentViewId =  async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let student;
try {
    student = await prisma.student.findUnique({ where: { id: id }
    });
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
    <StudentProfile student={student}/>
    </div>
  )
}

export default studentViewId