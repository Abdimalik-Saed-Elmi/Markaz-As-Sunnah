import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { format } from "date-fns";

export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const schedules = await prisma.examSchedule.findMany({
      include: {
        examSubject: {
          include: {
            examClassroom: {
              include: {
                exam: { include: { examType: true } },
                classroom: { include: { grade: true } },
              },
            },
            classroomSubject: { include: { subject: true } },
          },
        },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    const formatted = schedules.map((s) => {
      const es = s.examSubject;
      const ec = es.examClassroom;
      return {
        id: s.id,
        examId: ec.exam.id,
        classroomId: ec.classroom.id,
        subjectId: es.classroomSubject.subject.id,
        date: format(s.date, "yyyy-MM-dd"),
        startTime: s.startTime,
        endTime: s.endTime,
        exam: {
          id: ec.exam.id,
          name: ec.exam.name,
          examType: ec.exam.examType,
        },
        classroom: {
          id: ec.classroom.id,
          className: ec.classroom.className,
          grade: ec.classroom.grade,
        },
        subject: {
          id: es.classroomSubject.subject.id,
          subjectName: es.classroomSubject.subject.subjectName,
        },
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("[EXAMS_SCHEDULE_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch schedules" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { examId, classroomId, subjectId, date, startTime, endTime } = body;

    if (!examId || !classroomId || !subjectId || !date || !startTime || !endTime) {
      return NextResponse.json(
        { error: "examId, classroomId, subjectId, date, startTime, and endTime are required" },
        { status: 400 }
      );
    }

    const examClassroom = await prisma.examClassroom.findFirst({
      where: { examId, classroomId },
      include: {
        subjects: {
          include: { classroomSubject: true },
        },
      },
    });

    if (!examClassroom) {
      return NextResponse.json(
        { error: "Exam classroom not found for this exam and classroom" },
        { status: 404 }
      );
    }

    const examSubject = examClassroom.subjects.find(
      (es) => es.classroomSubject.subjectId === subjectId
    );

    if (!examSubject) {
      return NextResponse.json(
        { error: "Subject not found for this exam and classroom" },
        { status: 404 }
      );
    }

    const scheduleDate = new Date(date);
    if (Number.isNaN(scheduleDate.getTime())) {
      return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    }

    const created = await prisma.examSchedule.create({
      data: {
        examSubjectId: examSubject.id,
        date: scheduleDate,
        startTime: String(startTime).trim(),
        endTime: String(endTime).trim(),
      },
      include: {
        examSubject: {
          include: {
            examClassroom: {
              include: {
                exam: { include: { examType: true } },
                classroom: { include: { grade: true } },
              },
            },
            classroomSubject: { include: { subject: true } },
          },
        },
      },
    });

    const es = created.examSubject;
    const ec = es.examClassroom;
    const response = {
      id: created.id,
      examId: ec.exam.id,
      classroomId: ec.classroom.id,
      subjectId: es.classroomSubject.subject.id,
      date: format(created.date, "yyyy-MM-dd"),
      startTime: created.startTime,
      endTime: created.endTime,
      exam: {
        id: ec.exam.id,
        name: ec.exam.name,
        examType: ec.exam.examType,
      },
      classroom: {
        id: ec.classroom.id,
        className: ec.classroom.className,
        grade: ec.classroom.grade,
      },
      subject: {
        id: es.classroomSubject.subject.id,
        subjectName: es.classroomSubject.subject.subjectName,
      },
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("[EXAMS_SCHEDULE_POST]", error);
    return NextResponse.json(
      { error: "Failed to create schedule" },
      { status: 500 }
    );
  }
}
