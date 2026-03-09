import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { getEffectiveBranchId } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";
import prisma from "@/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const branchIdParam = searchParams.get("branchId");
    const branchId = branchIdParam || getEffectiveBranchId(request, session as SessionWithBranch);
    const search = searchParams.get("search");
    const exam = searchParams.get("exam");
    const subject = searchParams.get("subject");
    const grade = searchParams.get("grade");
    const dateRange = searchParams.get("dateRange");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    // Build where conditions for exams (branch-scoped when in institution context)
    const examWhere: Record<string, unknown> = { ...(branchId && { branchId }) };
    if (search) {
      (examWhere as { OR?: unknown[] }).OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (exam && exam !== "all") {
      (examWhere as { examType?: { name: string } }).examType = {
        name: exam
      };
    }

    // Build date filter
    let dateFilter: Record<string, unknown> = {};
    if (dateRange) {
      const now = new Date();
      switch (dateRange) {
        case "this_month":
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth(), 1),
            lte: new Date(now.getFullYear(), now.getMonth() + 1, 0),
          };
          break;
        case "last_month":
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
            lte: new Date(now.getFullYear(), now.getMonth(), 0),
          };
          break;
        case "this_semester":
          dateFilter = {
            gte: new Date(now.getFullYear(), now.getMonth() - 6, 1),
            lte: now,
          };
          break;
      }
    }

    // Get exams with their results
    const exams = await prisma.exam.findMany({
      where: {
        ...(examWhere as object),
        ...(dateRange !== "all" && { startDate: dateFilter }),
      },
      include: {
        examType: true,
        classrooms: {
          include: {
            classroom: {
              include: {
                grade: true,
              },
            },
            subjects: {
              include: {
                classroomSubject: {
                  include: {
                    subject: true,
                  },
                },
                results: {
                  include: {
                    student: {
                      include: {
                        studentClassroom: {
                          include: {
                            classroom: {
                              include: {
                                grade: true,
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      skip,
      take: limit,
    });

    // Process exam results data
    const examResultsData = await Promise.all(
      exams.map(async (exam) => {
        // Get all exam results for this exam
        const allExamResults = exam.classrooms.flatMap((ec: any) =>
          ec.subjects.flatMap((es: any) => es.results)
        );

        // Filter by subject if specified
        let filteredResults = allExamResults;
        if (subject && subject !== "all") {
          filteredResults = allExamResults.filter((result: any) => {
            // Safe access to subject name
            const subjectName = result.examSubject?.classroomSubject?.subject?.subjectName;
            return subjectName === subject;
          });
        }

        // Filter by grade if specified
        if (grade && grade !== "all") {
          filteredResults = filteredResults.filter((result: any) => {
            const currentClassroom = result.student.studentClassroom.find(
              (sc: any) => sc.classroom.status === "ACTIVE"
            );
            return currentClassroom?.classroom.grade.gradeName === grade;
          });
        }

        if (filteredResults.length === 0) {
          return null;
        }

        // Calculate overall statistics
        const totalStudents = filteredResults.length;
        const totalScore = filteredResults.reduce((sum: number, result: any) => sum + result.score, 0);
        const averageScore = totalStudents > 0 ? (totalScore / totalStudents) : 0;
        const passedStudents = filteredResults.filter((result: any) => {
          // Access maxScore from the correct path in the data structure
          const maxScore = result.examSubject?.maxScore || 100; // Default to 100 if not found
          return (result.score / maxScore) * 100 >= 60;
        }).length;
        const passRate = totalStudents > 0 ? (passedStudents / totalStudents) * 100 : 0;

        // Group results by subject
        const subjectResultsMap = new Map();
        filteredResults.forEach((result: any) => {
          // Safe access to subject data
          const subject = result.examSubject?.classroomSubject?.subject;
          if (!subject) {
            console.warn("Missing subject data for result:", result.id);
            return; // Skip this result if subject data is missing
          }
          
          const subjectId = subject.id;
          const subjectName = subject.subjectName;
          const subjectCode = subject.subjectCode;

          if (!subjectResultsMap.has(subjectId)) {
            subjectResultsMap.set(subjectId, {
              subjectId,
              subjectName,
              subjectCode,
              scores: [],
              totalStudents: 0,
            });
          }

          const subjectData = subjectResultsMap.get(subjectId);
          const maxScore = result.examSubject?.maxScore || 100; // Default to 100 if not found
          const percentage = (result.score / maxScore) * 100;
          subjectData.scores.push(percentage);
          subjectData.totalStudents++;
        });

        // Calculate subject statistics
        const subjectResults = Array.from(subjectResultsMap.values()).map(subject => {
          const scores = subject.scores;
          const averageScore = scores.length > 0 
            ? scores.reduce((a: number, b: number) => a + b, 0) / scores.length 
            : 0;
          const passRate = scores.length > 0 
            ? (scores.filter((score: number) => score >= 60).length / scores.length) * 100 
            : 0;
          const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
          const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

          // Calculate standard deviation
          const mean = averageScore;
          const variance = scores.length > 0 
            ? scores.reduce((sum: number, score: number) => sum + Math.pow(score - mean, 2), 0) / scores.length 
            : 0;
          const standardDeviation = Math.sqrt(variance);

          return {
            ...subject,
            averageScore: Math.round(averageScore * 100) / 100,
            passRate: Math.round(passRate * 100) / 100,
            highestScore: Math.round(highestScore * 100) / 100,
            lowestScore: Math.round(lowestScore * 100) / 100,
            standardDeviation: Math.round(standardDeviation * 100) / 100,
          };
        });

        // Group results by student
        const studentResultsMap = new Map();
        filteredResults.forEach((result: any) => {
          const studentId = result.student.id;
          const studentName = `${result.student.firstName} ${result.student.lastName}`;
          const studentIdCode = result.student.studentId;

          if (!studentResultsMap.has(studentId)) {
            const currentClassroom = result.student.studentClassroom.find(
              (sc: any) => sc.classroom.status === "ACTIVE"
            );
            const studentGrade = currentClassroom?.classroom.grade.gradeName || "Unknown";

            studentResultsMap.set(studentId, {
              id: studentId,
              studentId: studentIdCode,
              studentName,
              grade: studentGrade,
              subjects: [],
              totalScore: 0,
              maxScore: 0,
            });
          }

          const studentData = studentResultsMap.get(studentId);
          const maxScore = result.examSubject?.maxScore || 100; // Default to 100 if not found
          const percentage = (result.score / maxScore) * 100;
          
          // Safe access to subject data
          const subject = result.examSubject?.classroomSubject?.subject;
          if (subject) {
            studentData.subjects.push({
              subjectId: subject.id,
              subjectName: subject.subjectName,
              score: result.score,
              maxScore: maxScore,
              percentage: Math.round(percentage * 100) / 100,
              grade: result.grade || "N/A",
              isPassed: percentage >= 60,
            });
          }

          studentData.totalScore += result.score;
          studentData.maxScore += maxScore;
        });

        // Calculate student statistics and performance
        const studentResults = Array.from(studentResultsMap.values()).map(student => {
          const averageScore = student.maxScore > 0 
            ? (student.totalScore / student.maxScore) * 100 
            : 0;
          
          // Determine performance level
          let performance: "EXCELLENT" | "GOOD" | "AVERAGE" | "BELOW_AVERAGE" | "POOR";
          if (averageScore >= 90) performance = "EXCELLENT";
          else if (averageScore >= 80) performance = "GOOD";
          else if (averageScore >= 70) performance = "AVERAGE";
          else if (averageScore >= 60) performance = "BELOW_AVERAGE";
          else performance = "POOR";

          return {
            ...student,
            averageScore: Math.round(averageScore * 100) / 100,
            rank: 0, // Will be calculated after sorting
            performance,
          };
        });

        // Sort students by average score and assign ranks
        studentResults.sort((a, b) => b.averageScore - a.averageScore);
        studentResults.forEach((student, index) => {
          student.rank = index + 1;
        });

        // Calculate grade distribution
        const gradeDistribution = {
          A: 0, B: 0, C: 0, D: 0, F: 0
        };

        studentResults.forEach(student => {
          const avgScore = student.averageScore;
          if (avgScore >= 90) gradeDistribution.A++;
          else if (avgScore >= 80) gradeDistribution.B++;
          else if (avgScore >= 70) gradeDistribution.C++;
          else if (avgScore >= 60) gradeDistribution.D++;
          else gradeDistribution.F++;
        });

        return {
          id: exam.id,
          examName: exam.name,
          examType: exam.examType.name,
          examDate: exam.startDate,
          totalStudents,
          averageScore: Math.round(averageScore * 100) / 100,
          passRate: Math.round(passRate * 100) / 100,
          subjectResults,
          studentResults,
          gradeDistribution,
        };
      })
    );

    // Filter out null values and get total count
    const filteredData = examResultsData.filter(Boolean);
    const totalCount = await prisma.exam.count({ where: examWhere });

    return NextResponse.json({
      data: filteredData,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching exam results data:", error);
    return NextResponse.json(
      { error: "Failed to fetch exam results data" },
      { status: 500 }
    );
  }
} 