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
  TrendingUp, 
  Users, 
  BookOpen, 
  Target, 
  Calendar,
  Download,
  Filter,
  Search,
  Eye,
  BarChart3,
  PieChart,
  LineChart,
  Award,
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  FileDown
} from "lucide-react";
import Link from "next/link";
import { useExportReportToPdf } from "@/lib/useExportReportToPdf";
import toast from "react-hot-toast";

interface StudentPerformance {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  email: string;
  grade: string;
  subjects: SubjectPerformance[];
  overallAverage: number;
  attendanceRate: number;
  examCount: number;
  progressRecords: ProgressRecord[];
}

interface SubjectPerformance {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  averageScore: number;
  examCount: number;
  highestScore: number;
  lowestScore: number;
  recentExams: ExamResult[];
  progress: ProgressRecord[];
}

interface ExamResult {
  id: string;
  examName: string;
  examDate: string;
  score: number;
  maxScore: number;
  percentage: number;
  grade: string;
  isPassed: boolean;
}

interface ProgressRecord {
  id: string;
  date: string;
  juzNumber: number;
  hizbNumber: number;
  surahName: string;
  ayaStart: number;
  ayaEnd: number;
  fluencyLevel: string;
  mistakesCount: number;
  comments?: string;
}

export default function StudentPerformanceReport() {
  const { contentRef, exportToPdf } = useExportReportToPdf();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [sortBy, setSortBy] = useState("overallAverage");

  const handleExportPdf = async () => {
    try {
      await exportToPdf("Student_Performance_Report.pdf");
      toast.success("Report exported as PDF.");
    } catch {
      toast.error("Failed to export PDF.");
    }
  };

  // Fetch student performance data
  const { data: performanceData, isLoading } = useQuery({
    queryKey: ["student-performance", searchTerm, selectedGrade, selectedSubject, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (selectedGrade !== "all") params.append("grade", selectedGrade);
      if (selectedSubject !== "all") params.append("subject", selectedSubject);
      if (dateRange !== "all") params.append("dateRange", dateRange);

      const response = await axios.get(`${API}/admin/reports/student-performance?${params}`);
      return response.data;
    },
  });

  const students: StudentPerformance[] = useMemo(() => {
    const raw = performanceData?.data;
    if (!Array.isArray(raw)) return [];
    return raw.map((s: any) => ({
      ...s,
      subjects: s.subjects ?? [],
      progressRecords: s.progressRecords ?? [],
    }));
  }, [performanceData?.data]);

  // Filter and sort students
  const filteredAndSortedStudents = useMemo(() => {
    let filtered = students;

    // Apply filters
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedGrade !== "all") {
      filtered = filtered.filter(student => student.grade === selectedGrade);
    }

    if (selectedSubject !== "all") {
      filtered = filtered.filter(student => 
        (student.subjects ?? []).some((subject: SubjectPerformance) => subject.subjectId === selectedSubject)
      );
    }

    // Sort students
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "overallAverage":
          return b.overallAverage - a.overallAverage;
        case "attendanceRate":
          return b.attendanceRate - a.attendanceRate;
        case "examCount":
          return b.examCount - a.examCount;
        case "name":
          return a.firstName.localeCompare(b.firstName);
        default:
          return 0;
      }
    });

    return filtered;
  }, [students, searchTerm, selectedGrade, selectedSubject, sortBy]);

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-blue-600";
    if (score >= 70) return "text-yellow-600";
    if (score >= 60) return "text-orange-600";
    return "text-red-600";
  };

  const getPerformanceBadge = (score: number) => {
    if (score >= 90) return <Badge className="bg-green-100 text-green-800">Excellent</Badge>;
    if (score >= 80) return <Badge className="bg-blue-100 text-blue-800">Good</Badge>;
    if (score >= 70) return <Badge className="bg-yellow-100 text-yellow-800">Average</Badge>;
    if (score >= 60) return <Badge className="bg-orange-100 text-orange-800">Below Average</Badge>;
    return <Badge className="bg-red-100 text-red-800">Poor</Badge>;
  };

  const getAttendanceColor = (rate: number) => {
    if (rate >= 95) return "text-green-600";
    if (rate >= 90) return "text-blue-600";
    if (rate >= 80) return "text-yellow-600";
    return "text-red-600";
  };

  const exportReport = () => {
    // Implementation for exporting report
    console.log("Exporting student performance report...");
  };

  const overallStats = useMemo(() => {
    if (filteredAndSortedStudents.length === 0) return null;

    const totalStudents = filteredAndSortedStudents.length;
    const avgOverallScore = filteredAndSortedStudents.reduce((sum, student) => sum + student.overallAverage, 0) / totalStudents;
    const avgAttendance = filteredAndSortedStudents.reduce((sum, student) => sum + student.attendanceRate, 0) / totalStudents;
    const totalExams = filteredAndSortedStudents.reduce((sum, student) => sum + student.examCount, 0);

    return {
      totalStudents,
      avgOverallScore: Math.round(avgOverallScore * 100) / 100,
      avgAttendance: Math.round(avgAttendance * 100) / 100,
      totalExams,
    };
  }, [filteredAndSortedStudents]);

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
            <h1 className="text-3xl font-bold text-gray-900">Student Performance Report</h1>
            <p className="text-gray-600 mt-1">Individual student progress across subjects</p>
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
              <Label>Search Students</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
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
              <Label>Date Range</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue placeholder="All Time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="this_month">This Month</SelectItem>
                  <SelectItem value="last_month">Last Month</SelectItem>
                  <SelectItem value="this_semester">This Semester</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Overall Average" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overallAverage">Overall Average</SelectItem>
                  <SelectItem value="attendanceRate">Attendance Rate</SelectItem>
                  <SelectItem value="examCount">Exam Count</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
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
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900">{overallStats.totalStudents}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Overall Score</p>
                  <p className="text-2xl font-bold text-green-600">{overallStats.avgOverallScore}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Attendance</p>
                  <p className="text-2xl font-bold text-blue-600">{overallStats.avgAttendance}%</p>
                </div>
                <Calendar className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Exams</p>
                  <p className="text-2xl font-bold text-purple-600">{overallStats.totalExams}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Students Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Student Performance Details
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
          ) : filteredAndSortedStudents.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Overall Average</TableHead>
                    <TableHead>Attendance Rate</TableHead>
                    <TableHead>Exam Count</TableHead>
                    <TableHead>Subjects</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {student.firstName} {student.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {student.studentId}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{student.grade}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getPerformanceColor(student.overallAverage)}`}>
                            {student.overallAverage.toFixed(1)}%
                          </span>
                          {getPerformanceBadge(student.overallAverage)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getAttendanceColor(student.attendanceRate)}`}>
                            {student.attendanceRate.toFixed(1)}%
                          </span>
                          <Progress value={student.attendanceRate} className="w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{student.examCount}</span>
                          <FileText className="w-4 h-4 text-gray-400" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {(student.subjects ?? []).slice(0, 2).map((subject) => (
                            <div key={subject.subjectId} className="text-sm">
                              <span className="font-medium">{subject.subjectName}:</span>
                              <span className={`ml-1 ${getPerformanceColor(subject.averageScore)}`}>
                                {subject.averageScore.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                          {(student.subjects ?? []).length > 2 && (
                            <div className="text-xs text-gray-500">
                              +{(student.subjects ?? []).length - 2} more subjects
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-green-500" />
                          <span className="text-sm">
                            {(student.progressRecords ?? []).length} records
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/dashboard/admin/reports/academic/student-performance/${student.id}`}>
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
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedGrade !== "all" || selectedSubject !== "all"
                  ? "Try adjusting your filters"
                  : "No student performance data available"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Performance Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Excellent (90%+)</span>
                </div>
                <span className="text-sm font-medium">
                  {filteredAndSortedStudents.filter(s => s.overallAverage >= 90).length} students
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">Good (80-89%)</span>
                </div>
                <span className="text-sm font-medium">
                  {filteredAndSortedStudents.filter(s => s.overallAverage >= 80 && s.overallAverage < 90).length} students
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm">Average (70-79%)</span>
                </div>
                <span className="text-sm font-medium">
                  {filteredAndSortedStudents.filter(s => s.overallAverage >= 70 && s.overallAverage < 80).length} students
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-sm">Below Average (60-69%)</span>
                </div>
                <span className="text-sm font-medium">
                  {filteredAndSortedStudents.filter(s => s.overallAverage >= 60 && s.overallAverage < 70).length} students
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm">Poor (&lt;60%)</span>
                </div>
                <span className="text-sm font-medium">
                  {filteredAndSortedStudents.filter(s => s.overallAverage < 60).length} students
                </span>
              </div>
             </div>
           </CardContent>
         </Card>

         <Card>
           <CardHeader>
             <CardTitle className="flex items-center gap-2">
               <LineChart className="w-5 h-5" />
               Top Performers
             </CardTitle>
           </CardHeader>
           <CardContent>
             <div className="space-y-3">
               {filteredAndSortedStudents
                 .slice(0, 5)
                 .map((student, index) => (
                   <div key={student.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                     <div className="flex items-center gap-3">
                       <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium">
                         {index + 1}
                       </div>
                       <div>
                         <div className="font-medium text-sm">
                           {student.firstName} {student.lastName}
                         </div>
                         <div className="text-xs text-gray-500">{student.studentId}</div>
                       </div>
                     </div>
                     <div className="text-right">
                       <div className="font-medium text-green-600">
                         {student.overallAverage.toFixed(1)}%
                       </div>
                       <div className="text-xs text-gray-500">{student.grade}</div>
                     </div>
                   </div>
                 ))}
             </div>
           </CardContent>
         </Card>
       </div>
     </div>
   );
} 