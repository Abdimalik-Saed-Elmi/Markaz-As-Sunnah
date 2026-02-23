import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import prisma from "@/prisma/client";

export async function GET() {
  try {
    // Get real grades from the database
    const grades = await prisma.grade.findMany();
    
    // Get example grade names or use defaults  
    const gradeNames = grades.length > 0
      ? grades.map(g => g.gradeName)
      : ["Form I", "Form II", "Form III", "Form IV", "Form V"];
    
    // Create sample data using real data where possible
    const classrooms: { className: string; gradeName: string }[] = [];

    // Generate examples for each grade
    for (let i = 0; i < Math.min(gradeNames.length, 3); i++) {
      const grade = gradeNames[i];
      classrooms.push(
        { className: `${grade.replace("Form ", "")}A`, gradeName: grade },
        { className: `${grade.replace("Form ", "")}B`, gradeName: grade }
      );
    }

    // Add note row
    classrooms.push({ 
      className: "NOTE", 
      gradeName: "Grade must exist in system"
    });

    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(classrooms);

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Classrooms");

    // Generate the Excel file
    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    // Create headers for the response
    const headers = new Headers();
    headers.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    headers.set("Content-Disposition", "attachment; filename=classroom_template.xlsx");

    return new NextResponse(excelBuffer, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Error generating template:", error);
    return NextResponse.json(
      { error: "Error generating template" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}