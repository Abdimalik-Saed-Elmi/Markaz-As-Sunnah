import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if ((session.user as { role?: string }).role !== "student") {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // Get student ID from user
    const student = await prisma.student.findFirst({
      where: {
        users: {
          some: { id: session.user.id }
        }
      },
      include: {
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true
              }
            }
          }
        },
        parent: true
      }
    });

    if (!student) {
      return NextResponse.json({ success: false, message: "Student not found" }, { status: 404 });
    }

    return NextResponse.json(student);

  } catch (error) {
    console.error("Error fetching student profile:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: Record<string, unknown> = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    if (body === null || typeof body !== "object") body = {};
    const { firstName, lastName, email, phone, address } = body as { firstName?: string; lastName?: string; email?: string; phone?: string; address?: string };

    // Get student ID from user
    const student = await prisma.student.findFirst({
      where: {
        users: {
          some: { id: session.user.id }
        }
      }
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Update student profile
    const updatedStudent = await prisma.student.update({
      where: {
        id: student.id
      },
      data: {
        firstName: firstName || student.firstName,
        lastName: lastName || student.lastName,
        email: email || student.email,
        phone: phone || student.phone,
        address: address || student.address,
      },
      include: {
        studentClassroom: {
          include: {
            classroom: {
              include: {
                grade: true
              }
            }
          }
        },
        parent: true
      }
    });

    return NextResponse.json(updatedStudent);

  } catch (error) {
    console.error("Error updating student profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 