import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { createStudentSchema } from "@/app/validationSchema/studentSchema";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      console.error("No file provided in request");
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    console.log("Processing file:", file.name);
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);
    console.log("Excel data parsed:", data);

    const students = data.map((row: any) => {
      const student = {
        firstName: row.firstName || "",
        lastName: row.lastName || "",
        dateOfBirth: row.dateOfBirth || "",
        gender: row.gender || "",
        address: row.address || "",
        phone: row.phone || "",
        email: row.email || "",
        admissionDate: row.admissionDate || "",
        parentId: row.parentId || "",
      };

      console.log("Validating student:", student);
      const result = createStudentSchema.safeParse(student);
      if (!result.success) {
        console.log("Validation failed:", result.error.errors);
      }
      return {
        ...student,
        isValid: result.success,
        errors: !result.success ? result.error.errors.map(e => e.message) : [],
      };
    });

    console.log("Processed students:", students);
    return NextResponse.json({ students });
  } catch (error) {
    console.error("Error processing file:", error);
    return NextResponse.json(
      { error: "Error processing file" },
      { status: 500 }
    );
  }
} 