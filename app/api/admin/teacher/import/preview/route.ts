import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { teacherSchema } from "@/app/validationSchema/teacherSchema";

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

    const teachers = data.map((row: any) => {
      const teacherData = {
        firstName: row["First Name"] || "",
        lastName: row["Last Name"] || "",
        dateOfBirth: row["Date of Birth"] || "",
        gender: row["Gender"] || "",
        address: row["Address"] || "",
        phone: row["Phone"] || "",
        email: row["Email"] || "",
        employmentType: row["Employment Type"] || "fullTime",
        hireDate: row["Hire Date"] || new Date().toISOString().split("T")[0],
      };

      try {
        teacherSchema.parse(teacherData);
        return { ...teacherData, isValid: true };
      } catch (error: any) {
        return {
          ...teacherData,
          isValid: false,
          errors: error.errors.map((err: any) => err.message),
        };
      }
    });

    return NextResponse.json({ teachers });
  } catch (error: any) {
    console.error("Error processing Excel file:", error);
    return NextResponse.json(
      { error: "Error processing Excel file" },
      { status: 500 }
    );
  }
} 