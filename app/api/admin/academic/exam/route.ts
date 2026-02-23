import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { createExamSchema } from "@/app/validationSchema/exam/examSchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

const prisma = new PrismaClient();

interface Classroom {
  id: string;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    console.log("Received exam data:", body);

    if (!body) {
      return NextResponse.json({ error: "No data provided" }, { status: 400 });
    }

    // Validate the exam data
    const result = createExamSchema.safeParse(body);
    if (!result.success) {
      console.log("Validation failed:", result.error);
      return NextResponse.json(
        { error: "Invalid exam data", details: result.error.errors },
        { status: 400 }
      );
    }

    // Get academicPeriodId - either from body or find active one
    let academicPeriodId: string | undefined = body.academicPeriodId;
    let academicPeriodYear: string | null = null;

    // If no period provided, use the active one
    if (!academicPeriodId) {
      const activeAcademicPeriod = await prisma.academicPeriod.findFirst({
        where: {
          status: "ACTIVE",
        },
      });

      if (activeAcademicPeriod) {
        academicPeriodId = activeAcademicPeriod.id;
        academicPeriodYear = activeAcademicPeriod.academicYear;
        console.log("Using active academic period:", academicPeriodId);
      } else {
        return NextResponse.json(
          { error: "No active academic period found and none provided" },
          { status: 400 }
        );
      }
    }

    // Check if exam already exists
    const existingExam = await prisma.exam.findFirst({
      where: {
        name: body.name,
        academicPeriodId: academicPeriodId,
      },
    });

    if (existingExam) {
      return NextResponse.json(
        { error: "Exam already exists for this academic period" },
        { status: 400 }
      );
    }

    // Get classrooms based on the selection
    let classroomsToAssign: { id: string }[] = [];
    if (body.classrooms === "all") {
      classroomsToAssign = await prisma.classroom.findMany({
        select: { id: true },
      });
    } else if (Array.isArray(body.classrooms)) {
      classroomsToAssign = body.classrooms.map((id: string) => ({ id }));
    } else if (body.classrooms) {
      classroomsToAssign = [{ id: body.classrooms }];
    } else {
      return NextResponse.json(
        { error: "No classrooms provided" },
        { status: 400 }
      );
    }

    // Create the exam with classrooms
    const exam = await prisma.exam.create({
      data: {
        name: body.name,
        academicYear: academicPeriodYear || body.academicYear,
        description: body.description,
        academicPeriodId: academicPeriodId,
        examTypeId: body.examTypeId,
        startDate: new Date(body.startDate),
        endDate: body.endDate ? new Date(body.endDate) : null,
        status: body.status || "DRAFT",
        classrooms: {
          create: classroomsToAssign.map((classroom: { id: string }) => ({
            classroomId: classroom.id,
          })),
        },
      },
      include: {
        classrooms: {
          include: {
            classroom: true,
          },
        },
        examType: true,
        AcademicPeriod: true,
      },
    }) as any;

    // Create subjects for each classroom
    // exam.classrooms is available because of the include above
    for (const examClassroom of exam.classrooms as Array<any>) {
      const classroomSubjects = await prisma.classroomSubject.findMany({
        where: {
          classroomId: examClassroom.classroomId,
          status: "ACTIVE",
        },
      });

      await Promise.all(
        classroomSubjects.map((classroomSubject: any) =>
          prisma.examSubject.create({
            data: {
              examClassroomId: examClassroom.id,
              classroomSubjectId: classroomSubject.id,
              maxScore: body.maxScore || 100,
              passingScore: body.passingScore || 40,
            },
          })
        )
      );
    }

    // Fetch the complete exam with all relations
    const completeExam = await prisma.exam.findUnique({
      where: { id: exam.id },
      include: {
        classrooms: {
          include: {
            classroom: true,
          },
        },
        examType: true,
        AcademicPeriod: true,
      },
    });

    if (!completeExam) {
      return NextResponse.json(
        { error: "Failed to retrieve exam after creation" },
        { status: 500 }
      );
    }

    console.log("Created exam successfully:", exam.id);
    return NextResponse.json(completeExam);
  } catch (error: any) {
    console.error("Error creating exam:", error?.message || "Unknown error");
    return NextResponse.json(
      {
        error: "Error creating exam",
        message: error?.message || "Unknown error",
        code: error?.code,
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const exams = await prisma.exam.findMany({
      orderBy: { startDate: "desc" },
      include: { examType: true, classrooms: true, AcademicPeriod: true },
    });
    return NextResponse.json(exams);
  } catch (error) {
    console.error("Error fetching exams:", error);
    return NextResponse.json({ error: "Error fetching exams" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
