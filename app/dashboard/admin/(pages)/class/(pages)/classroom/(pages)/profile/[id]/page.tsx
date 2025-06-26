import React from 'react'
import prisma from '@/prisma/client';
import ClassroomProfile from '../_components/ClassroomProfile';

const classroomViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let classroom;
  try {
    classroom = await prisma.classroom.findUnique({
      where: { id: id },
      include: {
        classroomSubjects: {
          include: {
            subject: true,
            teacher: true,
          }
        },
        grade: true,
        StudentClassroom: {
          include: {
            student: true,
            classroom: true,
          },
        },
        Attendance: {
          include: {
            student: true,
            classroom: true,
            assignedBy: true,
          }
        },
      }
    });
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
      <ClassroomProfile classroom={classroom} />
    </div>
  )
}

export default classroomViewId