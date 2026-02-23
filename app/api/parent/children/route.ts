import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import prisma from "@/prisma/client";

export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = (session.user as { role?: string }).role;
    if (role !== "parent") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const userId = (session.user as { id?: string }).id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { parentId: true },
    });

    if (!user?.parentId) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    const parent = await prisma.parent.findUnique({
      where: { id: user.parentId },
      include: {
        students: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            studentId: true,
            studentClassroom: {
              select: {
                classroom: {
                  select: {
                    className: true,
                    grade: { select: { gradeName: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!parent || !Array.isArray(parent.students)) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    const data = parent.students.map((s) => ({
      id: s.id,
      firstName: s.firstName,
      lastName: s.lastName,
      studentId: s.studentId ?? null,
      studentClassroom: Array.isArray(s.studentClassroom)
        ? s.studentClassroom.map((sc) => ({
            classroom: sc.classroom
              ? {
                  className: sc.classroom.className,
                  grade: sc.classroom.grade
                    ? { gradeName: sc.classroom.grade.gradeName }
                    : null,
                }
              : null,
          }))
        : [],
    }));

    const payload = { data };
    return NextResponse.json(payload, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (typeof console !== "undefined" && console.error) {
      console.error("GET /api/parent/children error:", message);
    }
    return NextResponse.json(
      { error: "Failed to load children" },
      { status: 500 }
    );
  }
}
