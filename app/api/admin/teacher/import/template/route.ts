import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

const sampleTeachers = [
  {
    "First Name": "Ahmed",
    "Last Name": "Mohamed",
    "Date of Birth": "1985-06-15",
    "Gender": "Male",
    "Address": "Hodan District, Mogadishu",
    "Phone": "+252 615 123456",
    "Email": "ahmed.mohamed@school.edu",
    "Employment Type": "fullTime",
    "Hire Date": "2020-09-01"
  },
  {
    "First Name": "Fadumo",
    "Last Name": "Hassan",
    "Date of Birth": "1990-03-22",
    "Gender": "Female",
    "Address": "Waberi District, Mogadishu",
    "Phone": "+252 615 234567",
    "Email": "fadumo.hassan@school.edu",
    "Employment Type": "fullTime",
    "Hire Date": "2021-01-15"
  },
  {
    "First Name": "Omar",
    "Last Name": "Abdi",
    "Date of Birth": "1988-11-30",
    "Gender": "Male",
    "Address": "Shangaani District, Mogadishu",
    "Phone": "+252 615 345678",
    "Email": "omar.abdi@school.edu",
    "Employment Type": "partTime",
    "Hire Date": "2022-03-01"
  },
  {
    "First Name": "Amina",
    "Last Name": "Ibrahim",
    "Date of Birth": "1992-07-18",
    "Gender": "Female",
    "Address": "Hamrweyne District, Mogadishu",
    "Phone": "+252 615 456789",
    "Email": "amina.ibrahim@school.edu",
    "Employment Type": "fullTime",
    "Hire Date": "2021-09-01"
  },
  {
    "First Name": "Mohamed",
    "Last Name": "Ali",
    "Date of Birth": "1987-04-25",
    "Gender": "Male",
    "Address": "Bondhere District, Mogadishu",
    "Phone": "+252 615 567890",
    "Email": "mohamed.ali@school.edu",
    "Employment Type": "contract",
    "Hire Date": "2023-01-01"
  },
  {
    "First Name": "Hodan",
    "Last Name": "Yusuf",
    "Date of Birth": "1991-09-12",
    "Gender": "Female",
    "Address": "Wadajir District, Mogadishu",
    "Phone": "+252 615 678901",
    "Email": "hodan.yusuf@school.edu",
    "Employment Type": "fullTime",
    "Hire Date": "2022-09-01"
  },
  {
    "First Name": "Abdi",
    "Last Name": "Farah",
    "Date of Birth": "1986-12-05",
    "Gender": "Male",
    "Address": "Daynile District, Mogadishu",
    "Phone": "+252 615 789012",
    "Email": "abdi.farah@school.edu",
    "Employment Type": "partTime",
    "Hire Date": "2023-03-15"
  },
  {
    "First Name": "Sahra",
    "Last Name": "Mohamed",
    "Date of Birth": "1993-02-28",
    "Gender": "Female",
    "Address": "Yaqshid District, Mogadishu",
    "Phone": "+252 615 890123",
    "Email": "sahra.mohamed@school.edu",
    "Employment Type": "fullTime",
    "Hire Date": "2022-01-01"
  },
  {
    "First Name": "Hassan",
    "Last Name": "Omar",
    "Date of Birth": "1989-08-14",
    "Gender": "Male",
    "Address": "Karaan District, Mogadishu",
    "Phone": "+252 615 901234",
    "Email": "hassan.omar@school.edu",
    "Employment Type": "fullTime",
    "Hire Date": "2021-03-01"
  },
  {
    "First Name": "Maryam",
    "Last Name": "Ahmed",
    "Date of Birth": "1994-05-20",
    "Gender": "Female",
    "Address": "Dharkenley District, Mogadishu",
    "Phone": "+252 615 012345",
    "Email": "maryam.ahmed@school.edu",
    "Employment Type": "contract",
    "Hire Date": "2023-06-01"
  }
];

export async function GET() {
  try {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Convert the data to a worksheet
    const worksheet = XLSX.utils.json_to_sheet(sampleTeachers);
    
    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Teachers");
    
    // Generate the Excel file buffer
    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    
    // Create headers for the response
    const headers = new Headers();
    headers.append("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    headers.append("Content-Disposition", "attachment; filename=somali_teachers_template.xlsx");
    
    return new NextResponse(excelBuffer, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Error generating Excel template:", error);
    return NextResponse.json(
      { error: "Error generating Excel template" },
      { status: 500 }
    );
  }
} 