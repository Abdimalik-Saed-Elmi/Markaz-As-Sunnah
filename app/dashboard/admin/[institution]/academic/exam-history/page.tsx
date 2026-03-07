"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Exam {
  id: string;
  name: string;
  examType: {
    name: string;
  };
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
}

interface ExamResult {
  id: string;
  score: number;
  grade: string;
  isPassed: boolean;
  remarks: string;
  createdAt: string;
  student: Student;
  examSubject: {
    classroomSubject: {
      subject: {
        subjectName: string;
      };
    };
  };
}

export default function ExamHistoryPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [selectedClassroom, setSelectedClassroom] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(false);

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
      console.error(error);
    }
  };

  const handleExamChange = async (examId: string) => {
    setSelectedExam(examId);
    setSelectedClassroom("");
    setResults([]);
    try {
      const response = await fetch(`/api/exams/${examId}/classrooms`);
      if (!response.ok) throw new Error("Failed to fetch classrooms");
      const data = await response.json();
      setClassrooms(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleClassroomChange = async (classroomId: string) => {
    setSelectedClassroom(classroomId);
    setLoading(true);
    try {
      const response = await fetch(
        `/api/exams/results/history?examId=${selectedExam}&classroomId=${classroomId}`
      );
      if (!response.ok) throw new Error("Failed to fetch results");
      const data = await response.json();
      setResults(data);
    } catch (error) {
      toast.error("Failed to fetch results");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results.filter((result) => {
    const studentName = `${result.student.firstName} ${result.student.lastName}`.toLowerCase();
    const subjectName = result.examSubject.classroomSubject.subject.subjectName.toLowerCase();
    const query = searchQuery.toLowerCase();
    return studentName.includes(query) || subjectName.includes(query);
  });

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader>
          <CardTitle>Exam Result History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="w-[300px]">
              <Select
                value={selectedExam}
                onValueChange={handleExamChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an exam" />
                </SelectTrigger>
                <SelectContent>
                  {exams.map((exam) => (
                    <SelectItem key={exam.id} value={exam.id}>
                      {exam.name} ({exam.examType.name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-[300px]">
              <Select
                value={selectedClassroom}
                onValueChange={handleClassroomChange}
                disabled={!selectedExam}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a classroom" />
                </SelectTrigger>
                <SelectContent>
                  {classrooms.map((classroom) => (
                    <SelectItem key={classroom.id} value={classroom.id}>
                      {classroom.grade.gradeName} - {classroom.className}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Input
                placeholder="Search by student name or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-4">Loading results...</div>
          ) : filteredResults.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredResults.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell>
                      {result.student.firstName} {result.student.lastName}
                    </TableCell>
                    <TableCell>
                      {result.examSubject.classroomSubject.subject.subjectName}
                    </TableCell>
                    <TableCell>{result.score}</TableCell>
                    <TableCell>{result.grade || "N/A"}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          result.isPassed
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {result.isPassed ? "Passed" : "Failed"}
                      </span>
                    </TableCell>
                    <TableCell>{result.remarks || "N/A"}</TableCell>
                    <TableCell>
                      {new Date(result.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : selectedClassroom ? (
            <div className="text-center py-4">No results found</div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
} 