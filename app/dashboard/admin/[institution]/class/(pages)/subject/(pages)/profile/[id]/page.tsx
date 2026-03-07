import React from 'react'
import prisma from '@/prisma/client';
import SubjectProfile from '../_components/SubjectProfile';

const subjectViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let subject;
  try {
    subject = await prisma.subject.findUnique({
      where: { id: id },
      include: {
        classroomSubjects: true,
      }
    });
  } catch (err) {
    console.error('error', err);
    subject == null
  }
  // Convert null to undefined if necessary
  if (subject == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <SubjectProfile subject={subject} />
    </div>
  )
}

export default subjectViewId