import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

const sampleStudents = [
  {
    firstName: "Ahmed",
    lastName: "Mohamed",
    dateOfBirth: "2005-05-15",
    gender: "Male",
    address: "Mogadishu, Somalia",
    phone: "+252 615 123456",
    email: "ahmed.mohamed@example.com",
    admissionDate: "2023-09-01",
    parentId: "P001",
  },
  {
    firstName: "Fadumo",
    lastName: "Hassan",
    dateOfBirth: "2006-03-20",
    gender: "Female",
    address: "Hargeisa, Somalia",
    phone: "+252 615 234567",
    email: "fadumo.hassan@example.com",
    admissionDate: "2023-09-01",
    parentId: "P002",
  },
  {
    firstName: "Omar",
    lastName: "Ali",
    dateOfBirth: "2005-11-10",
    gender: "Male",
    address: "Kismayo, Somalia",
    phone: "+252 615 345678",
    email: "omar.ali@example.com",
    admissionDate: "2023-09-01",
    parentId: "P003",
  },
  {
    firstName: "Amina",
    lastName: "Abdi",
    dateOfBirth: "2006-07-25",
    gender: "Female",
    address: "Bosaso, Somalia",
    phone: "+252 615 456789",
    email: "amina.abdi@example.com",
    admissionDate: "2023-09-01",
    parentId: "P004",
  },
  {
    firstName: "Mohamed",
    lastName: "Yusuf",
    dateOfBirth: "2005-09-30",
    gender: "Male",
    address: "Mogadishu, Somalia",
    phone: "+252 615 567890",
    email: "mohamed.yusuf@example.com",
    admissionDate: "2023-09-01",
    parentId: "P005",
  },
  {
    firstName: "Hodan",
    lastName: "Ibrahim",
    dateOfBirth: "2006-01-15",
    gender: "Female",
    address: "Hargeisa, Somalia",
    phone: "+252 615 678901",
    email: "hodan.ibrahim@example.com",
    admissionDate: "2023-09-01",
    parentId: "P006",
  },
  {
    firstName: "Abdi",
    lastName: "Farah",
    dateOfBirth: "2005-12-05",
    gender: "Male",
    address: "Kismayo, Somalia",
    phone: "+252 615 789012",
    email: "abdi.farah@example.com",
    admissionDate: "2023-09-01",
    parentId: "P007",
  },
  {
    firstName: "Sahra",
    lastName: "Mohamed",
    dateOfBirth: "2006-04-20",
    gender: "Female",
    address: "Bosaso, Somalia",
    phone: "+252 615 890123",
    email: "sahra.mohamed@example.com",
    admissionDate: "2023-09-01",
    parentId: "P008",
  },
  {
    firstName: "Hassan",
    lastName: "Omar",
    dateOfBirth: "2005-08-10",
    gender: "Male",
    address: "Mogadishu, Somalia",
    phone: "+252 615 901234",
    email: "hassan.omar@example.com",
    admissionDate: "2023-09-01",
    parentId: "P009",
  },
  {
    firstName: "Maryam",
    lastName: "Ahmed",
    dateOfBirth: "2006-06-15",
    gender: "Female",
    address: "Hargeisa, Somalia",
    phone: "+252 615 012345",
    email: "maryam.ahmed@example.com",
    admissionDate: "2023-09-01",
    parentId: "P010",
  },
];

export async function GET() {
  try {
    const worksheet = XLSX.utils.json_to_sheet(sampleStudents);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="somali_students_template.xlsx"',
      },
    });
  } catch (error) {
    console.error("Error generating template:", error);
    return NextResponse.json(
      { error: "Error generating template" },
      { status: 500 }
    );
  }
} 