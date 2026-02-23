import React from "react";
import prisma from "@/prisma/client";
import StudentProfile from "../_components/StudentProfile";

const UserViewId = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;

  try {
    const user = await prisma.student.findUnique({
      where: { id },
      include: {
        users: true,
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true,
              },
            },
          },
        },
        fees: true,
        parent: true,
        attendances: {
          include: {
            classroom: true,
            assignedBy: true,
            student: true,
          },
        },
        borrowedBooks: true,
        examResults: true,
      },
    });

    if (!user) {
      return <div>not found</div>;
    }

    return (
      <div>
        <StudentProfile student={user} />
      </div>
    );
  } catch (err: unknown) {
    // ✅ prevents "payload must be object, received null"
    console.error(
      "Student profile error:",
      err instanceof Error ? err.message : String(err)
    );

    return <div>Something went wrong</div>;
  }
};

export default UserViewId;