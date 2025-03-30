import React from 'react'
import prisma from '@/prisma/client';
import GradeProfile from '../_components/GradeProfile';

const gradeViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let grade;
  try {
    grade = await prisma.grade.findUnique({
      where: { id: id },
      include: {
        classrooms: true,
      }
    });
  } catch (err) {
    console.error('error', err);
    grade == null
  }
  // Convert null to undefined if necessary
  if (grade == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  console.log('grade', grade);
  return (
    <div>
      <GradeProfile grade={grade} />
    </div>
  )
}

export default gradeViewId