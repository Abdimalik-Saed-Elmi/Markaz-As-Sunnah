import React from 'react'
import prisma from '@/prisma/client';
import StudentProfile from '../_components/StudentProfile';

const userViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let user;
  try {
    user = await prisma.student.findUnique({
      where: { id: id },
      include: {
        user: true,
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true,
              },
            },
          }
        },
        fees: true,
        parent: true,
        attendances: {
          include: {
            classroom: true,
            assignedBy: true,
            student: true,
          }
        },
        borrowedBooks: true,
        examResults: true,
      }
    });
  } catch (err) {
    console.error('error', err);
    // Do not set user to null or undefined here
  }
  // If user is not found, return a valid React element
  if (!user) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <StudentProfile student={user} />
    </div>
  )
}

export default userViewId