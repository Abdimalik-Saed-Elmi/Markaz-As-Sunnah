import React from 'react'
import prisma from '@/prisma/client';
import TeacherRegisterForm from '../../add/_components/TeacherRegisterForm';
const teacherFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let teacher;
  try {
    teacher = await prisma.teacher.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    teacher == null
  }
  // Convert null to undefined if necessary
  if (teacher == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <TeacherRegisterForm teacher={teacher} />
    </div>
  )
}

export default teacherFormId