import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { createGradeSchema } from "@/app/validationSchema/gradeSchema";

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

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    const grades = data.map((row: any) => {
      const result = createGradeSchema.safeParse(row);
      return {
        gradeName: row.gradeName || "",
        isValid: result.success,
        errors: result.success ? [] : result.error.errors.map(e => e.message),
      };
    });

    return NextResponse.json(grades);
  } catch (error: any) {
    console.error("Error processing file:", error);
    return NextResponse.json(
      { error: "Error processing file" },
      { status: 500 }
    );
  }
} 