import React from 'react'
import prisma from '@/prisma/client';
import ExamProfile from '../_components/ExamProfile';

const ExamViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let exam;
  try {
    exam = await prisma.exam.findUnique({
      where: { id: id },
      include: {
        classrooms: {

          include: {
            classroom: {
              include: {
                grade: true,
                classroomSubjects: {
                  include: {
                    subject: true,
                    teacher: true,
                  },
                },
              }
            },  
            subjects: {
              include: {
                examClassroom: true,
              }
            },
          }
        },
        examType: true,
      }
    });
  } catch (err) {
    console.error('error', err);
    exam == null
  }
  // Convert null to undefined if necessary
  if (exam == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  console.log("exam,", exam)
  return (
    <div>
      <ExamProfile exam={exam} />
    </div>
  )
}

export default ExamViewId