import React from 'react'
import prisma from '@/prisma/client';
import ExamTypeProfile from '../_components/ExamTypeProfile';

const examTypeViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let examType;
  try {
    examType = await prisma.examType.findUnique({
      where: { id: id },
      include: {
        exams: {
          include: {
            classrooms: {
              include: {
                classroom: {
                  include: {
                    grade: true
                  }
                },
                subjects: {
                  include: {
                    classroomSubject: {
                      include: {
                        subject: true,
                        teacher: true
                      }
                    }
                  }
                }
              }
            }
          }
        },
      }
    });
  } catch (err) {
    console.error('error', err);
    examType == null
  }
  // Convert null to undefined if necessary
  if (examType == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  console.log('examType', examType);
  return (
    <div>
      <ExamTypeProfile examType={examType} />
    </div>
  )
}

export default examTypeViewId