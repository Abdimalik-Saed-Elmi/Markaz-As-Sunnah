import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { createClassroomSchema } from "@/app/validationSchema/classroomSchema";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Get all grades from the database
    const grades = await prisma.grade.findMany();
    console.log("Available grades:", grades);

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);
    console.log("Excel data:", data);

    const classrooms = data.map((row: any) => {
      // Find the grade by name (case-insensitive)
      const grade = grades.find(
        (g) => g.gradeName.toLowerCase() === (row.gradeName || "").toLowerCase()
      );

      if (!grade) {
        return {
          className: row.className || "",
          gradeName: row.gradeName || "",
          isValid: false,
          errors: [`Grade "${row.gradeName}" not found in database`],
        };
      }

      // Validate with basic validation
      if (!row.className) {
        return {
          className: "",
          gradeName: row.gradeName || "",
          gradeId: grade.id,
          isValid: false,
          errors: ["Classroom name is required"],
        };
      }

      return {
        className: row.className || "",
        gradeName: row.gradeName || "",
        gradeId: grade.id,
        isValid: true,
        errors: [],
      };
    });

    console.log("Processed classrooms:", classrooms);
    return NextResponse.json(classrooms);
  } catch (error: any) {
    console.error("Error processing file:", error);
    return NextResponse.json(
      { error: "Error processing file" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}