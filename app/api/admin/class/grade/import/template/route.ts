import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function GET() {
  try {
    // Sample grade data
    const grades = [
      { gradeName: "Form I" },
      { gradeName: "Form II" },
      { gradeName: "Form III" },
      { gradeName: "Form IV" },
      { gradeName: "Form V" },
      { gradeName: "Form VI" },
      { gradeName: "Grade 7" },
      { gradeName: "Grade 8" },
      { gradeName: "Grade 9" },
      { gradeName: "Grade 10" },
    ];

    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(grades);

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Grades");

    // Generate the Excel file
    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    // Create headers for the response
    const headers = new Headers();
    headers.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    headers.set("Content-Disposition", "attachment; filename=grade_template.xlsx");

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
  }
} 