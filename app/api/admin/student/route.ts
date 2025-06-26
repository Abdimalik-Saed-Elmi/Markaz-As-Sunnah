import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createStudentSchema } from "@/app/validationSchema/studentSchema";


// Function to generate a unique Student ID
async function generateStudentId(admissionYear: string) {
  // Count existing students to get the next available number
  const count = await prisma.student.count();

  // Format student number as a 4-digit string (e.g., 0001, 0023)
  const studentNumber = String(count + 1).padStart(4, "0");

  return `STD-${admissionYear}-${studentNumber}`;
}

// POST: Create a new student
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Check if the body is an array (multiple students) or an object (single student)
    const studentsData = Array.isArray(body) ? body : [body];
    
    // Validate all students first
    for (const [index, studentData] of studentsData.entries()) {
      const validation = createStudentSchema.safeParse(studentData);
      
      if (!validation.success) {
        return NextResponse.json({
          error: "Validation failed",
          details: validation.error.format(),
          failedStudentIndex: index
        }, { status: 400 });
      }
    }
    
    // Get the current student count once
    const studentCount = await prisma.student.count();
    
    // Use a transaction to create all students atomically
    const createdStudents = await prisma.$transaction(async (prismaClient) => {
      const students = [];
      
      for (let i = 0; i < studentsData.length; i++) {
        const studentData = studentsData[i];
        const admissionYear = studentData.admissionDate.slice(2, 4);
        const studentNumber = String(studentCount + i + 1).padStart(4, "0");
        const studentId = `STD-${admissionYear}-${studentNumber}`;
        
        // Handle parent information
        let parentId = studentData.parentId;
        
        if (!parentId && studentData.parent) {
          const newParent = await prismaClient.parent.create({
            data: {
              firstName: studentData.parent.firstName,
              lastName: studentData.parent.lastName,
              email: studentData.parent.email,
              phone: studentData.parent.phone,
              occupation: studentData.parent.occupation,
            }
          });
          parentId = newParent.id;
        }
        
        const student = await prismaClient.student.create({
          data: {
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            dateOfBirth: studentData.dateOfBirth,
            gender: studentData.gender,
            address: studentData.address,
            admissionDate: studentData.admissionDate,
            phone: studentData.phone || null,
            email: studentData.email || null,
            parentId: parentId || null,
            studentId,
          },
        });
        
        students.push(student);
      }
      
      return students;
    });
    
    return NextResponse.json(createdStudents, { status: 201 });
  } catch (error) {
    console.error("Error creating students:", error);
    return NextResponse.json(
      { error: "Failed to create students" },
      { status: 500 }
    );
  }
}

// GET: Fetch all students
export async function GET(request: NextRequest) {
  try {
    const students = await prisma.student.findMany({
      orderBy: {
        createdAt: "desc"},
      include: {
        parent: true,
        user: true,
      },
    });

    return NextResponse.json(students, { status: 200 });
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}
