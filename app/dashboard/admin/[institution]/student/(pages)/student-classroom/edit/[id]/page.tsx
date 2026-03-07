import React from 'react'
import prisma from '@/prisma/client';
import StudentClassroomRegisterForm from '../../assign/_components/AssignStudentClassroom';
const studentClassroomFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let studentClassroom;
  try {
    studentClassroom = await prisma.studentClassroom.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    studentClassroom == null
  }
  // Convert null to undefined if necessary
  if (studentClassroom == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <StudentClassroomRegisterForm assign={studentClassroom} />
    </div>
  )
}

export default studentClassroomFormId