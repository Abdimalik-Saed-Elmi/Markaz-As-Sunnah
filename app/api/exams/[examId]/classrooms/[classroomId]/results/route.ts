import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ examId: string; classroomId: string }> }
) {
  try {
    const { examId, classroomId } = await params;

    // Fetch all students in the classroom
    const students = await prisma.student.findMany({
      where: {
        studentClassroom: {
          some: {
            classroomId: classroomId,
          },
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        studentId: true,
        email: true,
      },
      orderBy: {
        firstName: 'asc',
      },
    });

    // Fetch all subjects for this classroom
    const subjects = await prisma.classroomSubject.findMany({
      where: {
        classroomId: classroomId,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        subject: {
          select: {
            id: true,
            subjectName: true,
            subjectCode: true,
          },
        },
      },
      orderBy: {
        subject: {
          subjectName: 'asc',
        },
      },
    });

    // Fetch all exam subjects for this exam and classroom
    const examSubjects = await prisma.examSubject.findMany({
      where: {
        examClassroom: {
          examId: examId,
          classroomId: classroomId,
        },
      },
      select: {
        id: true,
        maxScore: true,
        passingScore: true,
        classroomSubject: {
          select: {
            subject: {
              select: {
                id: true,
                subjectName: true,
                subjectCode: true,
              },
            },
          },
        },
      },
    });

    // Fetch all results for this exam and classroom
    const results = await prisma.examResult.findMany({
      where: {
        examSubject: {
          examClassroom: {
            examId: examId,
            classroomId: classroomId,
          },
        },
      },
      select: {
        id: true,
        score: true,
        grade: true,
        isPassed: true,
        remarks: true,
        studentId: true,
        examSubject: {
          select: {
            id: true,
            maxScore: true,
            passingScore: true,
            classroomSubject: {
              select: {
                subject: {
                  select: {
                    id: true,
                    subjectName: true,
                    subjectCode: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Organize results by student and subject
    const studentResults = students.map((student) => {
      const studentResult = {
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          studentId: student.studentId,
          email: student.email,
        },
        subjects: {} as Record<string, any>,
        totalScore: 0,
        totalMaxScore: 0,
        averageScore: 0,
        percentage: 0,
        passedSubjects: 0,
        totalSubjects: subjects.length,
      };

      // Initialize all subjects with null values
      subjects.forEach((subject) => {
        studentResult.subjects[subject.subject.id] = {
          score: null,
          maxScore: 0,
          passingScore: 0,
          isPassed: false,
          remarks: '',
        };
      });

      // Fill in actual results
      results.forEach((result) => {
        if (result.studentId === student.id) {
          const subjectId = result.examSubject.classroomSubject.subject.id;
          studentResult.subjects[subjectId] = {
            score: result.score,
            maxScore: result.examSubject.maxScore,
            passingScore: result.examSubject.passingScore,
            isPassed: result.isPassed,
            remarks: result.remarks || '',
          };

          // Calculate totals
          if (result.score !== null) {
            studentResult.totalScore += result.score;
            studentResult.totalMaxScore += result.examSubject.maxScore;
            if (result.isPassed) {
              studentResult.passedSubjects += 1;
            }
          }
        }
      });

      // Calculate averages and percentages
      if (studentResult.totalMaxScore > 0) {
        studentResult.averageScore = studentResult.totalScore / subjects.length;
        studentResult.percentage = (studentResult.totalScore / studentResult.totalMaxScore) * 100;
      }

      return studentResult;
    });

    return NextResponse.json({
      students: studentResults,
      subjects: subjects.map((s) => s.subject),
      examSubjects: examSubjects,
    });

  } catch (error) {
    console.error("Error fetching class results:", error);
    return NextResponse.json(
      { error: "Failed to fetch class results" },
      { status: 500 }
    );
  }
} 