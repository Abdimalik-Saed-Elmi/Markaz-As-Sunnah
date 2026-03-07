import React from 'react'
import prisma from '@/prisma/client';
import StudentClassroomView from '../_components/StudentClassroom';
const studentClassroomFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let studentClassroom;
  try {
    studentClassroom = await prisma.studentClassroom.findUnique({
       where: { id: id },
       include: {
        classroom: true,
        student: true,
       }
     });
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
      <StudentClassroomView classroom={studentClassroom} />
    </div>
  )
}

export default studentClassroomFormId