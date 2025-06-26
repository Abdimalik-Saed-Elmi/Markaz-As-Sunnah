"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { Check, ChevronsUpDown, Download } from "lucide-react";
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

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  email: string;
}

interface Subject {
  id: string;
  subjectName: string;
  subjectCode: string;
}

interface ExamResult {
  id: string;
  score: number;
  grade: string | null;
  isPassed: boolean | null;
  remarks: string;
  examSubjectId: string;
  studentId: string;
  submittedAt: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
  };
  examSubject: {
    id: string;
    maxScore: number;
    passingScore: number;
    classroomSubject: {
      subject: {
        id: string;
        subjectName: string;
        subjectCode: string;
      };
    };
  };
}

export default function AdminExamResultsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [selectedClassroom, setSelectedClassroom] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [classroomOpen, setClassroomOpen] = useState(false);
  const [studentOpen, setStudentOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [subjectScores, setSubjectScores] = useState<Record<string, number>>({});
  const [subjectRemarks, setSubjectRemarks] = useState<Record<string, string>>({});
  const [selectedExamData, setSelectedExamData] = useState<Exam | null>(null);
  const [selectedClassroomData, setSelectedClassroomData] = useState<Classroom | null>(null);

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
    setSelectedStudent("");
    setResults([]);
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
    setSelectedStudent("");
    setResults([]);
    setSelectedClassroomData(classrooms.find(classroom => classroom.id === classroomId) || null);
    try {
      const [studentsResponse, subjectsResponse] = await Promise.all([
        fetch(`/api/classrooms/${classroomId}/students`),
        fetch(`/api/classrooms/${classroomId}/subjects`),
      ]);

      if (!studentsResponse.ok || !subjectsResponse.ok) {
        throw new Error("Failed to fetch classroom data");
      }

      const [studentsData, subjectsData] = await Promise.all([
        studentsResponse.json(),
        subjectsResponse.json(),
      ]);

      setStudents(studentsData);
      setSubjects(subjectsData);
    } catch (error) {
      toast.error("Failed to fetch classroom data");
      console.error(error);
    }
  };

  const handleStudentChange = async (studentId: string) => {
    setSelectedStudent(studentId);
    setLoading(true);
    try {
      const response = await fetch(
        `/api/exams/results?examId=${selectedExam}&classroomId=${selectedClassroom}&studentId=${studentId}`
      );
      if (!response.ok) throw new Error("Failed to fetch results");
      const data = await response.json();
      setResults(data);

      // Initialize subject scores and remarks
      const initialScores: Record<string, number> = {};
      const initialRemarks: Record<string, string> = {};
      subjects.forEach((subject) => {
        const existingResult = data.find(
          (r: ExamResult) =>
            r.examSubject.classroomSubject.subject.id === subject.id
        );
        initialScores[subject.id] = existingResult?.score || 0;
        initialRemarks[subject.id] = existingResult?.remarks || "";
      });
      setSubjectScores(initialScores);
      setSubjectRemarks(initialRemarks);
    } catch (error) {
      toast.error("Failed to fetch results");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleScoreChange = (subjectId: string, score: number) => {
    setSubjectScores((prev) => ({
      ...prev,
      [subjectId]: score,
    }));
  };

  const handleRemarksChange = (subjectId: string, remarks: string) => {
    setSubjectRemarks((prev) => ({
      ...prev,
      [subjectId]: remarks,
    }));
  };

  const handleSubmitResults = async () => {
    if (!selectedExam || !selectedClassroom || !selectedStudent) {
      toast.error("Please select exam, classroom, and student");
      return;
    }

    setLoading(true);
    try {
      const results = await Promise.all(
        subjects.map((subject) =>
          fetch("/api/exams/results", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              examId: selectedExam,
              classroomId: selectedClassroom,
              studentId: selectedStudent,
              subjectId: subject.id,
              score: subjectScores[subject.id],
              remarks: subjectRemarks[subject.id],
            }),
          })
        )
      );

      if (results.some((r) => !r.ok)) {
        throw new Error("Failed to submit some results");
      }

      toast.success("Results submitted successfully");
      setIsCreateDialogOpen(false);
      handleStudentChange(selectedStudent); // Refresh results
    } catch (error) {
      toast.error("Failed to submit results");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number, passingScore: number) => {
    if (score >= passingScore * 1.5) return "text-green-600";
    if (score >= passingScore) return "text-blue-600";
    if (score >= passingScore * 0.75) return "text-amber-600";
    return "text-red-600";
  };

  const getSelectedExamName = () => {
    const exam = exams.find(e => e.id === selectedExam);
    return exam ? `${exam.name} (${exam.examType.name})` : "Select an exam";
  };

  const getSelectedClassroomName = () => {
    const classroom = classrooms.find(c => c.id === selectedClassroom);
    return classroom ? `${classroom.grade.gradeName} - ${classroom.className}` : "Select a classroom";
  };

  const getSelectedStudentName = () => {
    const student = students.find(s => s.id === selectedStudent);
    return student ? `${student.firstName} ${student.lastName} (${student.studentId})` : "Select a student";
  };

  const calculateTotalScore = () => {
    return results.reduce((total, result) => total + result.score, 0);
  };

  const calculateAverageScore = () => {
    return results.length > 0 ? calculateTotalScore() / results.length : 0;
  };

  const calculateTotalMaxScore = () => {
    return results.reduce((total, result) => total + result.examSubject.maxScore, 0);
  };

  const calculatePercentage = () => {
    const totalMax = calculateTotalMaxScore();
    return totalMax > 0 ? (calculateTotalScore() / totalMax) * 100 : 0;
  };

  const generateExamResultsPDF = () => {
    if (!results.length || !selectedExamData || !selectedClassroomData) {
      toast.error("No results to generate PDF");
      return;
    }

    const studentData = students.find(s => s.id === selectedStudent);
    if (!studentData) {
      toast.error("Student data not found");
      return;
    }

    // Create PDF document
    const doc = new jsPDF({ format: "a4", unit: "mm" }) as jsPDF & {
      lastAutoTable?: { finalY: number };
    };
    
    // Set document properties
    doc.setProperties({
      title: `Exam Results - ${studentData.firstName} ${studentData.lastName}`,
      subject: `${selectedExamData.name} Results`,
      creator: 'School Management System',
    });

    // Add background pattern
    addBackgroundPattern(doc);
    
    // Load school logo
    const img = new Image();
    img.src = "/logo.jpg";

    img.onload = function () {
      // Header section
      doc.addImage(img, "JPEG", 14, 15, 40, 20);
      
      // Add professional divider line
      doc.setDrawColor(0, 123, 255);
      doc.setLineWidth(0.5);
      doc.line(14, 40, 196, 40);

      // Exam title with better styling
      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.setTextColor(0, 62, 120);
      doc.text("EXAM RESULTS", 196, 25, { align: "right" });
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(70, 70, 70);
      doc.text(selectedExamData.name, 196, 32, { align: "right" });
      
      // School details
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(50, 50, 50);
      doc.text("School Management System", 14, 52);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Academic Excellence", 14, 58);
      doc.text("Quality Education", 14, 64);
      doc.text("Phone: +123 456 7890", 14, 70);
      doc.text("Email: info@school.com", 14, 76);
      
      // Exam and student details section
      const rightColX = 120;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text("EXAM DATE:", rightColX, 58);
      doc.text("ACADEMIC YEAR:", rightColX, 64);
      doc.text("CLASS:", rightColX, 70);
      
      doc.setFont("helvetica", "normal");
      doc.text(formatDate(new Date(results[0].submittedAt)), rightColX + 35, 58);
      doc.text(selectedExamData.academicYear, rightColX + 35, 64);
      doc.text(`${selectedClassroomData.grade.gradeName} - ${selectedClassroomData.className}`, rightColX + 35, 70);
      
      // Student information section
      doc.setFontSize(12);
      doc.setTextColor(0, 62, 120);
      doc.setFont("helvetica", "bold");
      doc.text("STUDENT INFORMATION", 14, 95);
      
      // Add subtle line below the title
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(14, 97, 196, 97);
      
      autoTable(doc, {
        startY: 105,
        body: [
          ["Student Name", `${studentData.firstName} ${studentData.lastName}`],
          ["Student ID", studentData.studentId],
          ["Email", studentData.email || "N/A"],
          ["Exam Type", selectedExamData.examType.name]
        ],
        theme: "plain",
        styles: { fontSize: 10, cellPadding: 3 },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 60 },
          1: { cellWidth: 100 }
        },
      });

      // Performance summary section
      doc.setFontSize(12);
      doc.setTextColor(0, 62, 120);
      doc.setFont("helvetica", "bold");
      doc.text("PERFORMANCE SUMMARY", 14, 150);
      
      // Add subtle line below the title
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(14, 152, 196, 152);
      
      autoTable(doc, {
        startY: 160,
        head: [["Metric", "Value"]],
        body: [
          ["Total Score", `${calculateTotalScore()}`], 
          ["Total Possible", `${calculateTotalMaxScore()}`],
          ["Percentage", `${calculatePercentage().toFixed(1)}%`],
          ["Average Score", `${calculateAverageScore().toFixed(1)}`],
          ["Subjects Taken", `${results.length}`],
        ],
        headStyles: {
          fillColor: [240, 240, 240],
          textColor: [50, 50, 50],
          fontStyle: 'bold',
          lineWidth: 0.1,
          lineColor: [200, 200, 200],
        },
        bodyStyles: {
          lineColor: [220, 220, 220],
        },
        columnStyles: {
          0: { cellWidth: 100 },
          1: { halign: 'right', fontStyle: 'bold' },
        },
        styles: {
          fontSize: 10,
          cellPadding: 4,
        },
        alternateRowStyles: {
          fillColor: [248, 248, 248],
        },
      });

      // Results table section
      const resultsTableY = (doc.lastAutoTable?.finalY || 200) + 15;
      doc.setFontSize(12);
      doc.setTextColor(0, 62, 120);
      doc.setFont("helvetica", "bold");
      doc.text("SUBJECT RESULTS", 14, resultsTableY);
      
      // Add subtle line below the title
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(14, resultsTableY + 2, 196, resultsTableY + 2);
      
      // Prepare results data for table
      const resultsData = results.map(result => [
        result.examSubject.classroomSubject.subject.subjectName,
        result.examSubject.classroomSubject.subject.subjectCode,
        result.score.toString(),
        result.examSubject.maxScore.toString(),
        result.examSubject.passingScore.toString(),
        result.score >= result.examSubject.passingScore ? "PASS" : "FAIL",
        result.remarks || "—"
      ]);

      autoTable(doc, {
        startY: resultsTableY + 10,
        head: [["Subject", "Code", "Score", "Out Of", "Pass Mark", "Status", "Remarks"]],
        body: resultsData,
        headStyles: {
          fillColor: [0, 62, 120],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          lineWidth: 0.1,
          lineColor: [0, 62, 120],
        },
        bodyStyles: {
          lineColor: [220, 220, 220],
        },
        columnStyles: {
          0: { cellWidth: 40 },
          1: { cellWidth: 25 },
          2: { halign: 'center', fontStyle: 'bold' },
          3: { halign: 'center' },
          4: { halign: 'center' },
          5: { halign: 'center' },
          6: { cellWidth: 35 }
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        alternateRowStyles: {
          fillColor: [248, 248, 248],
        },
      });
      
      // Footer with subtle design
      const pageHeight = doc.internal.pageSize.height;
      const footerY = (doc.lastAutoTable?.finalY || pageHeight - 60) + 15;
      
      // Check if we need a new page for signature and footer
      if (footerY > pageHeight - 50) {
        doc.addPage();
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text("Continued from previous page", 105, 20, { align: "center" });
      }
      
      // Add signature section
      const signatureY = Math.min(footerY, pageHeight - 60);
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      
      // Principal signature
      doc.line(30, signatureY + 20, 90, signatureY + 20);
      doc.setFontSize(10);
      doc.setTextColor(70, 70, 70);
      doc.text("Principal's Signature", 60, signatureY + 28, { align: "center" });
      
      // School Stamp 
      doc.line(120, signatureY + 20, 180, signatureY + 20);
      doc.text("Stamp Coordinator", 150, signatureY + 28, { align: "center" });
      
      
      
      
      // Awesome footer with gradient and professional design
      const finalFooterY = pageHeight - 25;
      drawGradientRect(doc, 0, finalFooterY, 210, 10, [50, 50, 50, 0.8], [100, 100, 100, 0.8]);
      
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text(
        "This is an official exam result from School Management System. This document contains security features.",
        105, finalFooterY + 6, { align: "center" }
      );
      doc.setTextColor(220, 220, 220);
      doc.text(`Generated: ${new Date().toLocaleString()} | Doc ID: SMS-${Math.random().toString(36).substring(2, 10).toUpperCase()}`, 196, pageHeight - 8, { align: "right" });
      
      // Save the PDF
      const fileName = `exam_results_${studentData.firstName}_${studentData.lastName}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
    };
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
    doc.rect(0, 0, 210, 297, "F");
    
    doc.setFillColor(248, 249, 250);
    
    // Create subtle diagonal pattern
    for (let i = 0; i < 15; i++) {
      for (let j = 0; j < 20; j++) {
        doc.circle(i * 20 - 10, j * 20 - 10, 0.5, "F");
      }
    }
    
    // Add very faded watermark text
    doc.setTextColor(248, 248, 248);
    doc.setFontSize(70);
    doc.setFont("helvetica", "bold");
    doc.text("EXAM RESULTS", 105, 160, { align: "center", angle: 45 });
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
      const charX = x + (radius - 1.5) * Math.cos(angle - Math.PI/2);
      const charY = y + (radius - 1.5) * Math.sin(angle - Math.PI/2);
      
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

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Exam Results Management</CardTitle>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>Create Results</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Enter Exam Results</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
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

                <div className="space-y-2">
                  <Label>Student</Label>
                  <Popover open={studentOpen} onOpenChange={setStudentOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={studentOpen}
                        className="w-full justify-between"
                        disabled={!selectedClassroom}
                      >
                        {getSelectedStudentName()}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search students by name, ID or email..." />
                        <CommandList>
                          <CommandEmpty>No student found.</CommandEmpty>
                          <CommandGroup>
                            {students.map((student) => (
                              <CommandItem
                                key={student.id}
                                value={`${student.firstName} ${student.lastName} ${student.studentId} ${student.email || ''}`}
                                onSelect={() => {
                                  handleStudentChange(student.id);
                                  setStudentOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedStudent === student.id ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {student.firstName} {student.lastName} ({student.studentId})
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                {selectedStudent && (
                  <ScrollArea className="h-[400px] rounded-md border p-4">
                    <div className="space-y-4">
                      {subjects.map((subject) => (
                        <div key={subject.id} className="space-y-2 border-b pb-4">
                          <Label className="font-medium text-lg">{subject.subjectName} ({subject.subjectCode})</Label>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Score</Label>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                value={subjectScores[subject.id] || 0}
                                onChange={(e) =>
                                  handleScoreChange(
                                    subject.id,
                                    parseFloat(e.target.value)
                                  )
                                }
                              />
                            </div>
                            <div>
                              <Label>Remarks</Label>
                              <Input
                                value={subjectRemarks[subject.id] || ""}
                                onChange={(e) =>
                                  handleRemarksChange(subject.id, e.target.value)
                                }
                                placeholder="Enter remarks"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}

                <div className="flex justify-end gap-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitResults}
                    disabled={loading || !selectedStudent}
                  >
                    {loading ? "Submitting..." : "Submit Results"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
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

            <div className="space-y-2">
              <Label>Student</Label>
              <Popover open={studentOpen} onOpenChange={setStudentOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={studentOpen}
                    className="w-full justify-between"
                    disabled={!selectedClassroom}
                  >
                    {getSelectedStudentName()}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search students by name, ID or email..." />
                    <CommandList>
                      <CommandEmpty>No student found.</CommandEmpty>
                      <CommandGroup>
                        {students.map((student) => (
                          <CommandItem
                            key={student.id}
                            value={`${student.firstName} ${student.lastName} ${student.studentId} ${student.email || ''}`}
                            onSelect={() => {
                              handleStudentChange(student.id);
                              setStudentOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedStudent === student.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {student.firstName} {student.lastName} ({student.studentId})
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
          ) : results.length > 0 ? (
            <div className="space-y-6">
              {/* Enhanced Header with Exam Details */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h2 className="text-2xl font-bold text-blue-900 mb-2">
                      {selectedExamData?.name || 'Exam Results'}
                    </h2>
                    <div className="space-y-1 text-blue-700">
                      <p><strong>Type:</strong> {selectedExamData?.examType?.name}</p>
                      <p><strong>Academic Year:</strong> {selectedExamData?.academicYear}</p>
                      <p><strong>Class:</strong> {selectedClassroomData?.grade?.gradeName} - {selectedClassroomData?.className}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">Student Information</h3>
                    <div className="space-y-1 text-blue-700">
                      <p className="text-xl font-medium">{results[0].student.firstName} {results[0].student.lastName}</p>
                      <p><strong>ID:</strong> {results[0].student.studentId}</p>
                      <p><strong>Date:</strong> {new Date(results[0].submittedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Summary */}
              <div className="grid md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{calculateTotalScore()}</div>
                    <div className="text-sm text-muted-foreground">Total Score</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{calculatePercentage().toFixed(1)}%</div>
                    <div className="text-sm text-muted-foreground">Percentage</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">{calculateAverageScore().toFixed(1)}</div>
                    <div className="text-sm text-muted-foreground">Average Score</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-orange-600">{results.length}</div>
                    <div className="text-sm text-muted-foreground">Subjects</div>
                  </CardContent>
                </Card>
              </div>
              
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead className="text-center">Score</TableHead>
                    <TableHead className="text-center">Out Of</TableHead>
                    <TableHead className="text-center">Pass Mark</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell className="font-medium">
                        {result.examSubject.classroomSubject.subject.subjectName}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {result.examSubject.classroomSubject.subject.subjectCode}
                      </TableCell>
                      <TableCell className={`text-center font-semibold ${getScoreColor(result.score, result.examSubject.passingScore)}`}>
                        {result.score}
                      </TableCell>
                      <TableCell className="text-center">
                        {result.examSubject.maxScore}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {result.examSubject.passingScore}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={result.score >= result.examSubject.passingScore ? "secondary" : "destructive"}>
                          {result.score >= result.examSubject.passingScore ? "PASS" : "FAIL"}
                        </Badge>
                      </TableCell>
                      <TableCell>{result.remarks || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              <div className="flex justify-end">
                <Button variant="outline" onClick={generateExamResultsPDF}>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
              </div>
            </div>
          ) : selectedStudent ? (
            <div className="text-center py-8 bg-slate-50 rounded-lg">
              <h3 className="font-medium text-lg">No results found</h3>
              <p className="text-muted-foreground mt-1">No exam results available for this student</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}