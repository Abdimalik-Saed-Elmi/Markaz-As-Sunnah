import React from 'react'
import prisma from '@/prisma/client';
import ClassroomSubjectRegisterForm from '../../add/_components/ClassroomSubjectRegisterForm';
const classroomSubjectFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let classroomSubject;
  try {
    classroomSubject = await prisma.classroomSubject.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    classroomSubject == null
  }
  // Convert null to undefined if necessary
  if (classroomSubject == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <ClassroomSubjectRegisterForm classroomSubject={classroomSubject} />
    </div>
  )
}

export default classroomSubjectFormId