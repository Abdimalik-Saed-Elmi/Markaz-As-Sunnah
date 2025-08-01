import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const examSubjectId = searchParams.get('examSubjectId');

    if (!examSubjectId) {
      return NextResponse.json({ error: "Exam Subject ID is required" }, { status: 400 });
    }

    // Get the teacher user
    const teacherUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { teacher: true }
    });

    if (!teacherUser?.teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 403 });
    }

    // Get the exam subject and verify teacher has access
    const examSubject = await prisma.examSubject.findFirst({
      where: {
        id: examSubjectId,
        classroomSubject: {
          teacherId: teacherUser.teacher.id
        }
      },
      include: {
        examClassroom: {
          include: {
            exam: {
              include: {
                examType: true,
                AcademicPeriod: true
              }
            },
            classroom: {
              include: {
                grade: true
              }
            }
          }
        },
        classroomSubject: {
          include: {
            subject: true,
            classroom: {
              include: {
                grade: true
              }
            }
          }
        }
      }
    });

    if (!examSubject) {
      return NextResponse.json({ 
        error: "Exam subject not found or access denied",
        details: "You don't have permission to grade this exam subject"
      }, { status: 404 });
    }

    // Get all students in this class
    const students = await prisma.studentClassroom.findMany({
      where: {
        classroomId: examSubject.classroomSubject.classroomId
      },
      include: {
        student: true
      }
    });

    console.log("Found students:", students.length);
    console.log("Exam subject:", {
      id: examSubject.id,
      maxScore: examSubject.maxScore,
      subjectName: examSubject.classroomSubject.subject.subjectName,
      className: examSubject.classroomSubject.classroom.className
    });

    // Get or create exam results for each student
    const examResults = await Promise.all(
      students.map(async (studentClass) => {
        let examResult = await prisma.examResult.findFirst({
          where: {
            examSubjectId: examSubject.id,
            studentId: studentClass.studentId
          }
        });

        // If no exam result exists, create a placeholder
        if (!examResult) {
          examResult = await prisma.examResult.create({
            data: {
              examSubjectId: examSubject.id,
              studentId: studentClass.studentId,
              teacherId: teacherUser.teacher!.id,
              score: 0,
              grade: null,
              remarks: null,
              isPassed: null
            }
          });
        }

        return {
          id: examResult.id,
          studentId: examResult.studentId,
          examSubjectId: examResult.examSubjectId,
          score: examResult.score,
          maxScore: examSubject.maxScore,
          comments: examResult.remarks,
          submittedAt: examResult.submittedAt,
          gradedAt: examResult.updatedAt,
          student: {
            id: studentClass.student.id,
            firstName: studentClass.student.firstName,
            lastName: studentClass.student.lastName,
            studentId: studentClass.student.studentId,
            image: studentClass.student.profilePictureId
          }
        };
      })
    );

    const gradingData = {
      examId: examSubject.examClassroom.exam.id,
      examName: examSubject.examClassroom.exam.name,
      examType: examSubject.examClassroom.exam.examType.name,
      academicPeriod: examSubject.examClassroom.exam.AcademicPeriod.academicYear,
      term: examSubject.examClassroom.exam.AcademicPeriod.term,
      subjectId: examSubject.classroomSubject.subjectId,
      subjectName: examSubject.classroomSubject.subject.subjectName,
      subjectCode: examSubject.classroomSubject.subject.subjectCode,
      className: examSubject.classroomSubject.classroom.className,
      gradeName: examSubject.classroomSubject.classroom.grade.gradeName,
      maxScore: examSubject.maxScore,
      passingScore: examSubject.passingScore,
      students: examResults
    };

    return NextResponse.json(gradingData, { status: 200 });
  } catch (error) {
    console.error("Error fetching grading data:", error);
    return NextResponse.json(
      { error: "Failed to fetch grading data" },
      { status: 500 }
    );
  }
} 