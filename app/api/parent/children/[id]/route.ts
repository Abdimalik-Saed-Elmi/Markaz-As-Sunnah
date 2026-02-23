import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import prisma from "@/prisma/client";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "parent") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const userId = (session.user as { id?: string }).id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { parentId: true },
  });

  if (!user?.parentId) {
    return NextResponse.json({ error: "No linked parent" }, { status: 403 });
  }

  const { id: studentId } = await params;

  const student = await prisma.student.findFirst({
    where: { id: studentId, parentId: user.parentId },
    include: {
      studentClassroom: {
        include: {
          classroom: {
            select: { id: true, className: true, grade: { select: { gradeName: true } } },
          },
        },
      },
    },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found or access denied" }, { status: 404 });
  }

  return NextResponse.json(student, { status: 200 });
}
