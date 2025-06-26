import React from 'react'
import prisma from '@/prisma/client';
import TeacherRegisterForm from '../../add/_components/TeacherRegisterForm';
import TeacherProfile from '../_components/TeacherProfile';

const teacherViewId =  async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let teacher;
try {
    teacher = await prisma.teacher.findUnique({ where: { id: id }, include: {
      classroomSubject: {
        include: {
          subject: true,
          classroom: true,
        }
      },
    }
    });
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
    <TeacherProfile teacher={teacher}/>
    </div>
  )
}

export default teacherViewId