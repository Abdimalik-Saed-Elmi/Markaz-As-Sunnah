import React from 'react'
import prisma from '@/prisma/client';
import ClassroomRegisterForm from '../../add/_components/ClassroomRegisterForm';
const classroomFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let classroom;
  try {
    classroom = await prisma.classroom.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    classroom == null
  }
  // Convert null to undefined if necessary
  if (classroom == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <ClassroomRegisterForm classroom={classroom} />
    </div>
  )
}

export default classroomFormId