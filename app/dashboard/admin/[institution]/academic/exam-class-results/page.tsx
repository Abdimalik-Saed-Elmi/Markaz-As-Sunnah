"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown, Download, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Exam {
  id: string;
  name: string;
  examType: {
    name: string;
  };
  academicYear: string;
  startDate: string;
  endDate: string;
}

interface Classroom {
  id: string;
  className: string;
  grade: {
    gradeName: string;
  };
}

interface Subject {
  id: string;
  subjectName: string;
  subjectCode: string;
}

interface StudentResult {
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    email: string;
  };
  subjects: Record<string, {
    score: number | null;
    maxScore: number;
    passingScore: number;
    isPassed: boolean;
    remarks: string;
  }>;
  totalScore: number;
  totalMaxScore: number;
  averageScore: number;
  percentage: number;
  passedSubjects: number;
  totalSubjects: number;
}

type SortField = 'name' | 'totalScore' | 'percentage' | 'averageScore' | 'passedSubjects';
type SortDirection = 'asc' | 'desc';

export default function AdminExamClassResultsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [studentResults, setStudentResults] = useState<StudentResult[]>([]);
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [selectedClassroom, setSelectedClassroom] = useState<string>("");
  const [classroomOpen, setClassroomOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedExamData, setSelectedExamData] = useState<Exam | null>(null);
  const [selectedClassroomData, setSelectedClassroomData] = useState<Classroom | null>(null);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await fetch("/api/exams");
      if (!response.ok) throw new Error("Failed to fetch exams");
      const data = await response.json();
      setExams(data);
    } catch (error) {
      toast.error("Failed to fetch exams");
      console.error(error);
    }
  };

  const handleExamChange = async (examId: string) => {
    setSelectedExam(examId);
    setSelectedClassroom("");
    setStudentResults([]);
    setSelectedExamData(exams.find(exam => exam.id === examId) || null);
    setSelectedClassroomData(null);
    try {
      const response = await fetch(`/api/exams/${examId}/classrooms`);
      if (!response.ok) throw new Error("Failed to fetch classrooms");
      const data = await response.json();
      setClassrooms(data);
    } catch (error) {
      toast.error("Failed to fetch classrooms");
      console.error(error);
    }
  };

  const handleClassroomChange = async (classroomId: string) => {
    setSelectedClassroom(classroomId);
    setStudentResults([]);
    setSelectedClassroomData(classrooms.find(classroom => classroom.id === classroomId) || null);
    setLoading(true);
    try {
      const response = await fetch(`/api/exams/${selectedExam}/classrooms/${classroomId}/results`);
      if (!response.ok) throw new Error("Failed to fetch class results");
      const data = await response.json();
      setStudentResults(data.students);
      setSubjects(data.subjects);
    } catch (error) {
      toast.error("Failed to fetch class results");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedExamName = () => {
    const exam = exams.find(e => e.id === selectedExam);
    return exam ? `${exam.name} (${exam.examType.name})` : "Select an exam";
  };

  const getSelectedClassroomName = () => {
    const classroom = classrooms.find(c => c.id === selectedClassroom);
    return classroom ? `${classroom.grade.gradeName} - ${classroom.className}` : "Select a classroom";
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortedResults = () => {
    if (!studentResults.length) return [];

    return [...studentResults].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'name':
          aValue = `${a.student.firstName} ${a.student.lastName}`.toLowerCase();
          bValue = `${b.student.firstName} ${b.student.lastName}`.toLowerCase();
          break;
        case 'totalScore':
          aValue = a.totalScore;
          bValue = b.totalScore;
          break;
        case 'percentage':
          aValue = a.percentage;
          bValue = b.percentage;
          break;
        case 'averageScore':
          aValue = a.averageScore;
          bValue = b.averageScore;
          break;
        case 'passedSubjects':
          aValue = a.passedSubjects;
          bValue = b.passedSubjects;
          break;
        default:
          return 0;
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  };

  const getScoreColor = (score: number | null, passingScore: number) => {
    if (score === null) return "text-gray-400";
    if (score >= passingScore * 1.5) return "text-green-600 font-bold";
    if (score >= passingScore) return "text-blue-600";
    if (score >= passingScore * 0.75) return "text-amber-600";
    return "text-red-600";
  };

  /**
 * Generates a professional and comprehensive PDF report for class exam results.
 * Incorporates detailed class summaries, student-wise performance, and visual enhancements.
 */
  const generateClassResultsPDF = async () => {
    // 1. Input Validation: Ensure all necessary data is available before proceeding.
    if (!studentResults?.length || !selectedExamData || !selectedClassroomData) {
      toast.error("Required data for PDF generation is missing. Please ensure student results, exam data, and classroom data are loaded.");
      return;
    }

    // 2. Initialize PDF Document: Setup basic document properties.
    const doc = new jsPDF({ format: "a4", orientation: "landscape", unit: "mm" }) as jsPDF & {
      lastAutoTable?: { finalY: number };
    };

    doc.setProperties({
      title: `Class Results - ${selectedExamData.name}`,
      subject: `${selectedClassroomData.grade.gradeName} - ${selectedClassroomData.className}`,
      creator: 'School Management System',
      keywords: `exam, results, class, ${selectedExamData.name}, ${selectedClassroomData.grade.gradeName}`,
    });

    // Add background pattern for a professional touch.
    addBackgroundPattern(doc);

    // 3. Load School Logo Asynchronously: Ensure logo is loaded before PDF content.
    const logoPath = "/logo.jpeg";
    let schoolLogo: HTMLImageElement | undefined;

    try {
      schoolLogo = await new Promise((resolve, reject) => {
        const img = new Image();
        img.src = logoPath;
        img.onload = () => resolve(img);
        img.onerror = (error) => reject(error);
      });
    } catch (error) {
      console.error("Failed to load school logo:", error);
      toast.warning("Could not load school logo. PDF will be generated without it.");
      // Continue execution even if logo fails to load
    }

    // 4. Header Section: School details, exam title, and a strong visual divider.
    const addHeader = (doc: any, logo?: HTMLImageElement) => {
      if (logo) {
        doc.addImage(logo, "JPEG", 14, 15, 40, 20); // x, y, width, height
      }

      // Professional divider line
      doc.setDrawColor(0, 123, 255); // A vibrant blue
      doc.setLineWidth(0.7); // Slightly thicker line
      doc.line(14, 40, doc.internal.pageSize.width - 14, 40); // Spanning almost full width

      // Exam title with enhanced styling
      doc.setFont("helvetica", "bold");
      doc.setFontSize(28); // Larger font for prominence
      doc.setTextColor(0, 50, 100); // Darker, richer blue
      doc.text("CLASS EXAM RESULTS", doc.internal.pageSize.width - 14, 28, { align: "right" });

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      doc.text(selectedExamData.name, doc.internal.pageSize.width - 14, 35, { align: "right" });

      // School details
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(50, 50, 50);
      doc.text("School Management System", 14, 52);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(90, 90, 90); // Slightly lighter for sub-details
      doc.text("Empowering Minds, Shaping Futures", 14, 58); // More engaging tagline
      doc.text("Dedicated to Academic Excellence & Holistic Growth", 14, 64);
      doc.text("Phone: +1 (555) 123-4567", 14, 70); // Example phone number
      doc.text("Email: contact@sms.edu", 14, 76); // Example email

      // Exam and class details section
      const rightColX = doc.internal.pageSize.width - 90; // Adjust for better alignment
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text("EXAM DATE:", rightColX, 58);
      doc.text("ACADEMIC YEAR:", rightColX, 64);
      doc.text("CLASS:", rightColX, 70);

      doc.setFont("helvetica", "normal");
      doc.text(formatDate(new Date(selectedExamData.startDate)), rightColX + 35, 58);
      doc.text(selectedExamData.academicYear, rightColX + 35, 64);
      doc.text(`${selectedClassroomData.grade.gradeName} - ${selectedClassroomData.className}`, rightColX + 35, 70);
    };

    addHeader(doc, schoolLogo);

    // 5. Class Summary Section: Key performance indicators at a glance.
    const addClassSummary = (doc: any) => {
      doc.setFontSize(14); // Larger for section title
      doc.setTextColor(0, 62, 120);
      doc.setFont("helvetica", "bold");
      doc.text("CLASS PERFORMANCE SUMMARY", 14, 95);

      // Subtle line below the title
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.4);
      doc.line(14, 97.5, doc.internal.pageSize.width - 14, 97.5);

      // Calculate class statistics
      const totalStudents = studentResults.length;
      const avgClassScore = (studentResults.reduce((sum, r) => sum + r.averageScore, 0) / totalStudents).toFixed(1);
      const classTotalScore = studentResults.reduce((sum, r) => sum + r.totalScore, 0);
      const classTotalMaxScore = studentResults.reduce((sum, r) => sum + r.totalMaxScore, 0);
      const classPercentage = classTotalMaxScore > 0 ? (classTotalScore / classTotalMaxScore) * 100 : 0;
      const studentsPassedAllSubjects = studentResults.filter(s => s.passedSubjects === s.totalSubjects).length;
      const passRate = totalStudents > 0 ? Math.round((studentsPassedAllSubjects / totalStudents) * 100) : 0;

      autoTable(doc, {
        startY: 105,
        head: [["Metric", "Value"]],
        body: [
          ["Total Enrolled Students", `${totalStudents}`],
          ["Total Subjects Offered", `${subjects.length}`],
          ["Class Average Score", `${avgClassScore} / 100`], // Clarify score scale
          ["Class Overall Percentage", `${classPercentage.toFixed(1)}%`],
          ["Class Pass Rate (All Subjects)", `${passRate}%`],
          ["Exam Type", selectedExamData.examType.name],
        ],
        headStyles: {
          fillColor: [20, 90, 160], // Darker blue
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          lineWidth: 0.1,
          lineColor: [20, 90, 160],
          fontSize: 10,
          halign: 'center',
        },
        bodyStyles: {
          lineColor: [220, 220, 220],
          fontSize: 10,
          textColor: [60, 60, 60],
        },
        columnStyles: {
          0: { cellWidth: 80, fontStyle: 'bold' },
          1: { halign: 'center', fontStyle: 'normal' },
        },
        styles: {
          cellPadding: 3,
          overflow: 'linebreak',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245], // Lighter grey
        },
      });
    };

    addClassSummary(doc);

    // 6. Student Results Table Section
    const addStudentResultsTable = (doc: any) => {
      const resultsTableY = (doc.lastAutoTable?.finalY || 150) + 15;
      doc.setFontSize(14);
      doc.setTextColor(0, 62, 120);
      doc.setFont("helvetica", "bold");
      doc.text("STUDENT PERFORMANCE BREAKDOWN", 14, resultsTableY); // More descriptive title

      // Subtle line below the title
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.4);
      doc.line(14, resultsTableY + 2.5, doc.internal.pageSize.width - 14, resultsTableY + 2.5);

      // Prepare results data for table
      const tableData = getSortedResults().map((result, index) => {
        const row = [
          `${index + 1}`,
          `${result.student.firstName} ${result.student.lastName}`,
          result.student.studentId,
        ];

        // Add subject scores with clear pass/fail indicators (✓ for pass, ✗ for fail)
        subjects.forEach(subject => {
          const subjectResult = result.subjects[subject.id];
          if (subjectResult?.score !== null && subjectResult?.score !== undefined) {
            const isPassed = subjectResult.score >= subjectResult.passingScore;
            row.push(`${subjectResult.score}${isPassed ? ' ✓' : ' ✗'}`);
          } else {
            row.push("N/A"); // Use N/A for Not Applicable/Missing Score
          }
        });

        // Add totals and averages
        row.push(result.totalScore.toString());
        row.push(result.percentage.toFixed(1) + "%");
        row.push(result.averageScore.toFixed(1));

        return row;
      });

      // Prepare headers
      const subjectHeaders = subjects.map(s => s.subjectName);
      const headers = [
        "No.",
        "Student Name",
        "Student ID",
        ...subjectHeaders,
        "Total Score",
        "Overall %",
        "Average Score"
      ];

      autoTable(doc, {
        startY: resultsTableY + 10,
        head: [headers],
        body: tableData,
        headStyles: {
          fillColor: [0, 62, 120], // Matches main blue
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          lineWidth: 0.1,
          lineColor: [0, 62, 120],
          fontSize: 9, // Slightly larger font for headers
          halign: 'center', // Center align headers
        },
        bodyStyles: {
          lineColor: [230, 230, 230], // Lighter line for body
          fontSize: 8,
          textColor: [40, 40, 40],
        },
        columnStyles: {
          0: { cellWidth: 12, halign: 'center' },
          1: { cellWidth: 45 },
          2: { cellWidth: 25, halign: 'center' }, // Center Student ID
          // Dynamic column widths for subjects might be needed here based on subject count
        },
        styles: {
          cellPadding: 2,
          overflow: 'linebreak', // Allows text to wrap
        },
        alternateRowStyles: {
          fillColor: [250, 250, 250], // Very light grey for alternate rows
        },
        didParseCell: function (data: any) {
          // Apply conditional formatting to subject scores
          const col = data.column.index;
          const isScoreColumn = col >= 3 && col < 3 + subjects.length;

          if (data.section === 'body' && isScoreColumn) {
            const cellText = data.cell.text[0];
            if (cellText && cellText !== "N/A") {
              const score = parseFloat(cellText.replace(/[✓✗]/g, ''));
              const subjectIndex = col - 3;
              const subject = subjects[subjectIndex];
              const studentResult = getSortedResults()[data.row.index];

              if (studentResult && studentResult.subjects && studentResult.subjects[subject.id]) {
                const passingScore = studentResult.subjects[subject.id].passingScore;

                if (score >= passingScore * 1.2) { // Distinction/Excellent
                  data.cell.styles.fillColor = [220, 255, 220]; // Light green
                  data.cell.styles.textColor = [0, 120, 0];
                  data.cell.styles.fontStyle = 'bold';
                } else if (score >= passingScore) { // Pass
                  data.cell.styles.fillColor = [220, 235, 255]; // Light blue
                  data.cell.styles.textColor = [0, 80, 180];
                  data.cell.styles.fontStyle = 'bold';
                } else if (score >= passingScore * 0.75) { // Borderline Pass
                  data.cell.styles.fillColor = [255, 245, 200]; // Light amber
                  data.cell.styles.textColor = [180, 100, 0];
                  data.cell.styles.fontStyle = 'bold';
                } else { // Fail
                  data.cell.styles.fillColor = [255, 220, 220]; // Light red
                  data.cell.styles.textColor = [180, 0, 0];
                  data.cell.styles.fontStyle = 'bold';
                }
                data.cell.styles.fontSize = 8;
                data.cell.styles.halign = 'center'; // Center align scores
              }
            }
          }

          // Enhanced styling for Percentage column
          if (col === headers.length - 2) { // Percentage column
            const percentage = parseFloat(data.cell.text[0].replace('%', ''));
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.fontSize = 9;
            data.cell.styles.halign = 'center';
            if (percentage >= 85) {
              data.cell.styles.fillColor = [220, 255, 220];
              data.cell.styles.textColor = [0, 120, 0];
            } else if (percentage >= 70) {
              data.cell.styles.fillColor = [220, 235, 255];
              data.cell.styles.textColor = [0, 80, 180];
            } else if (percentage >= 50) {
              data.cell.styles.fillColor = [255, 245, 200];
              data.cell.styles.textColor = [180, 100, 0];
            } else {
              data.cell.styles.fillColor = [255, 220, 220];
              data.cell.styles.textColor = [180, 0, 0];
            }
          }

          // Enhanced styling for Total Score column
          if (col === headers.length - 3) { // Total Score column
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.fontSize = 9;
            data.cell.styles.textColor = [0, 80, 150];
            data.cell.styles.fillColor = [240, 249, 255];
            data.cell.styles.halign = 'center';
          }

          // Enhanced styling for Average Score column
          if (col === headers.length - 1) { // Average Score column
            const average = parseFloat(data.cell.text[0]);
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.fontSize = 9;
            data.cell.styles.halign = 'center';
            if (average >= 85) {
              data.cell.styles.fillColor = [220, 255, 220];
              data.cell.styles.textColor = [0, 120, 0];
            } else if (average >= 70) {
              data.cell.styles.fillColor = [220, 235, 255];
              data.cell.styles.textColor = [0, 80, 180];
            } else if (average >= 50) {
              data.cell.styles.fillColor = [255, 245, 200];
              data.cell.styles.textColor = [180, 100, 0];
            } else {
              data.cell.styles.fillColor = [255, 220, 220];
              data.cell.styles.textColor = [180, 0, 0];
            }
          }

          // Student ID styling
          if (col === 2) { // Student ID
            data.cell.styles.textColor = [120, 120, 120];
            data.cell.styles.fontStyle = 'normal'; // Revert to normal as italic is less readable
            data.cell.styles.fontSize = 7;
          }

          // Student name styling
          if (col === 1) {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.textColor = [30, 30, 30]; // Darker for better contrast
          }
        },
      });
    };

    addStudentResultsTable(doc);

    // 7. Footer Section: Signatures and document metadata.
    const addFooter = (doc: any) => {
      const pageHeight = doc.internal.pageSize.height;
      let footerY = (doc.lastAutoTable?.finalY || pageHeight - 60) + 20;

      // Ensure footer starts on a new page if too close to content
      if (footerY > pageHeight - 60) {
        doc.addPage();
        addBackgroundPattern(doc); // Re-add background for new page
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text("--- Continued from previous page ---", doc.internal.pageSize.width / 2, 20, { align: "center" });
        footerY = 40; // Reset Y for new page footer content
      }

      // Signature section
      doc.setDrawColor(180, 180, 180); // Lighter line for signatures
      doc.setLineWidth(0.6);

      // Principal signature
      doc.line(50, footerY + 20, 120, footerY + 20);
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      doc.text("Principal's Signature", 85, footerY + 28, { align: "center" });

      // Exam coordinator signature
      doc.line(doc.internal.pageSize.width - 120, footerY + 20, doc.internal.pageSize.width - 50, footerY + 20);
      doc.text("Exam Coordinator", doc.internal.pageSize.width - 85, footerY + 28, { align: "center" });

      // Awesome footer with gradient and professional design
      const finalFooterY = pageHeight - 20; // Move footer up slightly
      drawGradientRect(doc, 0, finalFooterY, doc.internal.pageSize.width, 20, [0, 50, 100, 0.9], [0, 100, 200, 0.9]); // Blue gradient

      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(
        "This is an official class exam result from School Management System. Authenticity verifiable online.", // More descriptive text
        doc.internal.pageSize.width / 2, finalFooterY + 7, { align: "center" }
      );
      doc.setTextColor(220, 220, 220);
      doc.setFontSize(7);
      doc.text(`Generated: ${new Date().toLocaleString()} | Document ID: SMS-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        doc.internal.pageSize.width - 14, pageHeight - 5, { align: "right" }
      );
    };

    addFooter(doc);

    // 8. Save the PDF
    const fileName = `class_results_${selectedExamData.name.replace(/\s+/g, '_')}_${selectedClassroomData.className.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);

    toast.success("Class Results PDF generated successfully! Check your downloads.");
  };

  // Helper functions
  function formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function addBackgroundPattern(doc: jsPDF): void {
    // Add subtle background watermark/pattern
    doc.setFillColor(250, 250, 252);
    doc.rect(0, 0, 297, 210, "F");

    doc.setFillColor(248, 249, 250);

    // Create subtle diagonal pattern
    for (let i = 0; i < 20; i++) {
      for (let j = 0; j < 15; j++) {
        doc.circle(i * 20 - 10, j * 20 - 10, 0.5, "F");
      }
    }

    // Add very faded watermark text
    doc.setTextColor(248, 248, 248);
    doc.setFontSize(50);
    doc.setFont("helvetica", "bold");
    doc.text("CLASS RESULTS", 148, 105, { align: "center", angle: 45 });
  }

  // Helper functions for the PDF generation
  function drawGradientRect(doc: jsPDF, x: number, y: number, w: number, h: number, color1: number[], color2: number[]) {
    // Simulate gradient by drawing multiple rectangles with color transition
    const steps = 20;
    const stepWidth = w / steps;

    for (let i = 0; i < steps; i++) {
      const ratio = i / steps;
      const r = Math.floor(color1[0] + (color2[0] - color1[0]) * ratio);
      const g = Math.floor(color1[1] + (color2[1] - color1[1]) * ratio);
      const b = Math.floor(color1[2] + (color2[2] - color1[2]) * ratio);
      const a = color1[3] !== undefined ? color1[3] + ((color2[3] || 1) - (color1[3] || 1)) * ratio : 1;

      doc.setFillColor(r, g, b);
      doc.rect(x + i * stepWidth, y, stepWidth + 0.5, h, 'F');
    }
  }

  function drawQRPlaceholder(doc: jsPDF, x: number, y: number, size: number) {
    // Mock QR code for now
    doc.setFillColor(240, 240, 240);
    doc.rect(x, y, size, size, "F");

    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.5);
    doc.rect(x, y, size, size, "S");

    // Draw fake QR pattern
    const cellSize = size / 10;
    doc.setFillColor(50, 50, 50);

    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < 10; j++) {
        if (Math.random() > 0.6) {
          doc.rect(x + i * cellSize, y + j * cellSize, cellSize, cellSize, "F");
        }
      }
    }
  }

  function drawSealPlaceholder(doc: jsPDF, x: number, y: number, radius: number) {
    // Mock seal/stamp effect using circles instead of arcs
    doc.setDrawColor(0, 62, 120);
    doc.setLineWidth(0.5);
    doc.circle(x, y, radius, "S");
    doc.circle(x, y, radius - 3, "S");

    doc.setFontSize(5);
    doc.setTextColor(0, 62, 120);

    // Draw text in a circle pattern
    const text = "• SCHOOL • MANAGEMENT • SYSTEM • OFFICIAL • SEAL •";
    const chars = text.split('');
    const angleStep = (2 * Math.PI) / chars.length;

    for (let i = 0; i < chars.length; i++) {
      const angle = i * angleStep;
      const charX = x + (radius - 1.5) * Math.cos(angle - Math.PI / 2);
      const charY = y + (radius - 1.5) * Math.sin(angle - Math.PI / 2);

      doc.text(chars[i], charX, charY, {
        align: "center",
        angle: (angle * 180 / Math.PI)
      });
    }

    // Draw school initials in center
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("SMS", x, y + 3, { align: "center" });
  }

  const sortedResults = getSortedResults();
  console.log('studentResults', studentResults)

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Class Exam Results</CardTitle>
          {studentResults.length > 0 && (
            <Button variant="outline" onClick={generateClassResultsPDF}>
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <Label>Exam</Label>
              <Popover open={examOpen} onOpenChange={setExamOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={examOpen}
                    className="w-full justify-between"
                  >
                    {getSelectedExamName()}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search exams..." />
                    <CommandList>
                      <CommandEmpty>No exam found.</CommandEmpty>
                      <CommandGroup>
                        {exams.map((exam) => (
                          <CommandItem
                            key={exam.id}
                            value={`${exam.name} ${exam.examType.name}`}
                            onSelect={() => {
                              handleExamChange(exam.id);
                              setExamOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedExam === exam.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {exam.name} ({exam.examType.name})
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Classroom</Label>
              <Popover open={classroomOpen} onOpenChange={setClassroomOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={classroomOpen}
                    className="w-full justify-between"
                    disabled={!selectedExam}
                  >
                    {getSelectedClassroomName()}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search classrooms..." />
                    <CommandList>
                      <CommandEmpty>No classroom found.</CommandEmpty>
                      <CommandGroup>
                        {classrooms.map((classroom) => (
                          <CommandItem
                            key={classroom.id}
                            value={`${classroom.grade.gradeName} ${classroom.className}`}
                            onSelect={() => {
                              handleClassroomChange(classroom.id);
                              setClassroomOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedClassroom === classroom.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {classroom.grade.gradeName} - {classroom.className}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-full max-w-md">
                <div className="space-y-2 text-center">
                  <div className="text-lg font-medium">Loading results...</div>
                  <Progress value={50} className="w-full" />
                </div>
              </div>
            </div>
          ) : studentResults.length > 0 ? (
            <div className="space-y-6">
              {/* Enhanced Header with Exam Details */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h2 className="text-2xl font-bold text-blue-900 mb-2">
                      {selectedExamData?.name || 'Class Results'}
                    </h2>
                    <div className="space-y-1 text-blue-700">
                      <p><strong>Type:</strong> {selectedExamData?.examType?.name}</p>
                      <p><strong>Academic Year:</strong> {selectedExamData?.academicYear}</p>
                      <p><strong>Class:</strong> {selectedClassroomData?.grade?.gradeName} - {selectedClassroomData?.className}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">Summary</h3>
                    <div className="space-y-1 text-blue-700">
                      <p><strong>Total Students:</strong> {studentResults.length}</p>
                      <p><strong>Subjects:</strong> {subjects.length}</p>
                      <p><strong>Average Class Score:</strong> {(studentResults.reduce((sum, r) => sum + r.averageScore, 0) / studentResults.length).toFixed(1)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Results Table */}
              <div className="rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">No.</TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => handleSort('name')}
                        >
                          <div className="flex items-center gap-1">
                            Student Name
                            {sortField === 'name' ? (
                              sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                            ) : (
                              <ArrowUpDown className="h-3 w-3" />
                            )}
                          </div>
                        </TableHead>
                        <TableHead>Student ID</TableHead>
                        {subjects.map((subject) => (
                          <TableHead key={subject.id} className="text-center min-w-16">
                            {subject.subjectName}
                          </TableHead>
                        ))}
                        <TableHead
                          className="text-center cursor-pointer hover:bg-gray-50"
                          onClick={() => handleSort('totalScore')}
                        >
                          <div className="flex items-center justify-center gap-1">
                            Total
                            {sortField === 'totalScore' ? (
                              sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                            ) : (
                              <ArrowUpDown className="h-3 w-3" />
                            )}
                          </div>
                        </TableHead>
                        <TableHead
                          className="text-center cursor-pointer hover:bg-gray-50"
                          onClick={() => handleSort('percentage')}
                        >
                          <div className="flex items-center justify-center gap-1">
                            %
                            {sortField === 'percentage' ? (
                              sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                            ) : (
                              <ArrowUpDown className="h-3 w-3" />
                            )}
                          </div>
                        </TableHead>
                        <TableHead
                          className="text-center cursor-pointer hover:bg-gray-50"
                          onClick={() => handleSort('averageScore')}
                        >
                          <div className="flex items-center justify-center gap-1">
                            Avg
                            {sortField === 'averageScore' ? (
                              sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                            ) : (
                              <ArrowUpDown className="h-3 w-3" />
                            )}
                          </div>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedResults.map((result, index) => (
                        <TableRow key={result.student.id}>
                          <TableCell className="font-medium">{index + 1}</TableCell>
                          <TableCell className="font-medium">
                            {result.student.firstName} {result.student.lastName}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {result.student.studentId}
                          </TableCell>
                          {subjects.map((subject) => {
                            const subjectResult = result.subjects[subject.id];
                            return (
                              <TableCell
                                key={subject.id}
                                className={`text-center font-medium ${getScoreColor(subjectResult?.score || null, subjectResult?.passingScore || 0)}`}
                              >
                                {subjectResult?.score?.toString() || "—"}
                              </TableCell>
                            );
                          })}
                          <TableCell className="text-center font-bold text-blue-600">
                            {result.totalScore}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={result.percentage >= 50 ? "secondary" : "destructive"}>
                              {result.percentage.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            {result.averageScore.toFixed(1)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          ) : selectedClassroom ? (
            <div className="text-center py-8 bg-slate-50 rounded-lg">
              <h3 className="font-medium text-lg">No results found</h3>
              <p className="text-muted-foreground mt-1">No exam results available for this class</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}