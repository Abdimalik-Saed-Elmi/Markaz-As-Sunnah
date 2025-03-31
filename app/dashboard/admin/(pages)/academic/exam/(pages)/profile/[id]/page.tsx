import React from 'react'
import prisma from '@/prisma/client';
import ClassroomSubjectProfile from '../_components/ClassroomSubjectProfile';

const classroomSubjectViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let classroomSubject;
  try {
    classroomSubject = await prisma.classroomSubject.findUnique({
      where: { id: id },
      include: {
        classroom: true,
        subject: true,
        teacher: true,
        ExamSubject: true,
      }
    });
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
  console.log("classroomSubject,", classroomSubject)
  return (
    <div>
      <ClassroomSubjectProfile classroomSubject={classroomSubject} />
    </div>
  )
}

export default classroomSubjectViewId