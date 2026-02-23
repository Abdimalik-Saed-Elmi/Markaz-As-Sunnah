"use client";

import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Calendar,
  Download,
  Filter,
  Search,
  Eye,
  BarChart3,
  PieChart,
  LineChart,
  CheckCircle,
  AlertCircle,
  XCircle,
  Clock,
  Award,
  Target,
  BookOpen,
  Circle,
  FileDown
} from "lucide-react";
import Link from "next/link";
import { useExportReportToPdf } from "@/lib/useExportReportToPdf";
import toast from "react-hot-toast";

interface ExamResultData {
  id: string;
  examName: string;
  examType: string;
  examDate: string;
  totalStudents: number;
  averageScore: number;
  passRate: number;
  subjectResults: SubjectResult[];
  studentResults: StudentResult[];
  gradeDistribution: GradeDistribution;
}

interface SubjectResult {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  totalStudents: number;
  averageScore: number;
  passRate: number;
  highestScore: number;
  lowestScore: number;
  standardDeviation: number;
}

interface StudentResult {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  totalScore: number;
  averageScore: number;
  subjects: StudentSubjectResult[];
  rank: number;
  performance: "EXCELLENT" | "GOOD" | "AVERAGE" | "BELOW_AVERAGE" | "POOR";
}

interface StudentSubjectResult {
  subjectId: string;
  subjectName: string;
  score: number;
  maxScore: number;
  percentage: number;
  grade: string;
  isPassed: boolean;
}

interface GradeDistribution {
  A: number;
  B: number;
  C: number;
  D: number;
  F: number;
}

export default function ExamResultsReport() {
  const { contentRef, exportToPdf } = useExportReportToPdf();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExam, setSelectedExam] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [dateRange, setDateRange] = useState("all");

  const handleExportPdf = async () => {
    try {
      await exportToPdf("Exam_Results_Report.pdf");
      toast.success("Report exported as PDF.");
    } catch {
      toast.error("Failed to export PDF.");
    }
  };
  const [sortBy, setSortBy] = useState("averageScore");

  // Fetch exam types for filter dropdown
  const { data: examTypesData } = useQuery({
    queryKey: ["exam-types"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/academic/exam-type`);
      return response.data;
    },
  });

  // Fetch exam results data
  const { data: examData, isLoading } = useQuery({
    queryKey: ["exam-results", searchTerm, selectedExam, selectedSubject, selectedGrade, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (selectedExam !== "all") params.append("exam", selectedExam);
      if (selectedSubject !== "all") params.append("subject", selectedSubject);
      if (selectedGrade !== "all") params.append("grade", selectedGrade);
      if (dateRange !== "all") params.append("dateRange", dateRange);

      const response = await axios.get(`${API}/admin/reports/exam-results?${params}`);
      return response.data;
    },
  });

  const examResults: ExamResultData[] = examData?.data || [];
  const examTypes = examTypesData || [];

  // Filter and sort exam results
  const filteredAndSortedResults = useMemo(() => {
    let filtered = examResults;

    // Apply filters
    if (searchTerm) {
      filtered = filtered.filter(result => 
        result.examName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.examType.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedExam !== "all") {
      filtered = filtered.filter(result => result.examName === selectedExam);
    }

    if (selectedSubject !== "all") {
      filtered = filtered.filter(result => 
        result.subjectResults.some(subject => subject.subjectName === selectedSubject)
      );
    }

    if (selectedGrade !== "all") {
      filtered = filtered.filter(result => 
        result.studentResults.some(student => student.grade === selectedGrade)
      );
    }

    // Sort results
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "averageScore":
          return b.averageScore - a.averageScore;
        case "passRate":
          return b.passRate - a.passRate;
        case "totalStudents":
          return b.totalStudents - a.totalStudents;
        case "examDate":
          return new Date(b.examDate).getTime() - new Date(a.examDate).getTime();
        case "examName":
          return a.examName.localeCompare(b.examName);
        default:
          return 0;
      }
    });

    return filtered;
  }, [examResults, searchTerm, selectedExam, selectedSubject, selectedGrade, sortBy]);

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case "EXCELLENT":
        return "bg-green-100 text-green-800";
      case "GOOD":
        return "bg-blue-100 text-blue-800";
      case "AVERAGE":
        return "bg-yellow-100 text-yellow-800";
      case "BELOW_AVERAGE":
        return "bg-orange-100 text-orange-800";
      case "POOR":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPerformanceIcon = (performance: string) => {
    switch (performance) {
      case "EXCELLENT":
        return <Award className="w-4 h-4" />;
      case "GOOD":
        return <TrendingUp className="w-4 h-4" />;
      case "AVERAGE":
        return <Target className="w-4 h-4" />;
      case "BELOW_AVERAGE":
        return <TrendingDown className="w-4 h-4" />;
      case "POOR":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-blue-600";
    if (score >= 70) return "text-yellow-600";
    if (score >= 60) return "text-orange-600";
    return "text-red-600";
  };

  const exportReport = () => {
    // Implementation for exporting report
    console.log("Exporting exam results report...");
  };

  const overallStats = useMemo(() => {
    if (filteredAndSortedResults.length === 0) return null;

    const totalExams = filteredAndSortedResults.length;
    const totalStudents = filteredAndSortedResults.reduce((sum, exam) => sum + exam.totalStudents, 0);
    const overallAverageScore = filteredAndSortedResults.reduce((sum, exam) => sum + exam.averageScore, 0) / totalExams;
    const overallPassRate = filteredAndSortedResults.reduce((sum, exam) => sum + exam.passRate, 0) / totalExams;

    return {
      totalExams,
      totalStudents,
      overallAverageScore: Math.round(overallAverageScore * 100) / 100,
      overallPassRate: Math.round(overallPassRate * 100) / 100,
    };
  }, [filteredAndSortedResults]);

  return (
    <div ref={contentRef} className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/admin/reports">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Reports
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Exam Results Report</h1>
            <p className="text-gray-600 mt-1">Detailed exam performance analytics and statistics</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportPdf}>
            <FileDown className="w-4 h-4 mr-2" />
            Export as PDF
          </Button>
          <Button variant="outline" onClick={exportReport}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button>
            <BarChart3 className="w-4 h-4 mr-2" />
            Generate Charts
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <Label>Search Exams</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search by exam name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label>Exam Type</Label>
              <Select value={selectedExam} onValueChange={setSelectedExam}>
                <SelectTrigger>
                  <SelectValue placeholder="All Exam Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Exam Types</SelectItem>
                  {examTypes.map((examType: any) => (
                    <SelectItem key={examType.id} value={examType.name}>
                      {examType.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Subject</Label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="All Subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  <SelectItem value="Quran">Quran</SelectItem>
                  <SelectItem value="TAJWEED">Tajweed</SelectItem>
                  <SelectItem value="SUBAC">Subac</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Branch</Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger>
                  <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Average Score" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="averageScore">Average Score</SelectItem>
                  <SelectItem value="passRate">Pass Rate</SelectItem>
                  <SelectItem value="totalStudents">Total Students</SelectItem>
                  <SelectItem value="examDate">Exam Date</SelectItem>
                  <SelectItem value="examName">Exam Name</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overall Statistics */}
      {overallStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Exams</p>
                  <p className="text-2xl font-bold text-gray-900">{overallStats.totalExams}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-blue-600">{overallStats.totalStudents}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Score</p>
                  <p className="text-2xl font-bold text-green-600">{overallStats.overallAverageScore}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pass Rate</p>
                  <p className="text-2xl font-bold text-purple-600">{overallStats.overallPassRate}%</p>
                </div>
                <CheckCircle className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Exam Results Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Exam Results Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : filteredAndSortedResults.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Students</TableHead>
                    <TableHead>Avg Score</TableHead>
                    <TableHead>Pass Rate</TableHead>
                    <TableHead>Top Subject</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedResults.map((exam) => (
                    <TableRow key={exam.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{exam.examName}</div>
                          <div className="text-sm text-gray-500">{exam.examType}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{exam.examType}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(exam.examDate).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{exam.totalStudents}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getScoreColor(exam.averageScore)}`}>
                            {exam.averageScore.toFixed(1)}%
                          </span>
                          <Progress value={exam.averageScore} className="w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getScoreColor(exam.passRate)}`}>
                            {exam.passRate.toFixed(1)}%
                          </span>
                          <Progress value={exam.passRate} className="w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {exam.subjectResults.length > 0 
                            ? exam.subjectResults.reduce((top, current) => 
                                current.averageScore > top.averageScore ? current : top
                              ).subjectName
                            : "N/A"
                          }
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/dashboard/admin/reports/academic/exam-results/${exam.id}`}>
                            <Button size="sm" variant="outline">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No exam results found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedExam !== "all" || selectedSubject !== "all"
                  ? "Try adjusting your filters"
                  : "No exam results data available"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subject Performance Overview */}
      {filteredAndSortedResults.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Subject Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAndSortedResults[0]?.subjectResults.map((subject) => (
                  <div key={subject.subjectId} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <div className="font-medium">{subject.subjectName}</div>
                      <div className="text-sm text-gray-500">{subject.subjectCode}</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-medium ${getScoreColor(subject.averageScore)}`}>
                        {subject.averageScore.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-500">
                        {subject.passRate.toFixed(1)}% pass rate
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Grade Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(filteredAndSortedResults[0]?.gradeDistribution || {}).map(([grade, count]) => (
                  <div key={grade} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${
                        grade === 'A' ? 'bg-green-500' :
                        grade === 'B' ? 'bg-blue-500' :
                        grade === 'C' ? 'bg-yellow-500' :
                        grade === 'D' ? 'bg-orange-500' : 'bg-red-500'
                      }`}></div>
                      <span className="text-sm">Grade {grade}</span>
                    </div>
                    <span className="text-sm font-medium">{count} students</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
} 