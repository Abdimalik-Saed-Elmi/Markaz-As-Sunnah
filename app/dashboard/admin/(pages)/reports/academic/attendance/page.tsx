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
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Clock,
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
  Minus,
  FileText,
  Target,
  Circle,
  FileDown
} from "lucide-react";
import Link from "next/link";
import { useExportReportToPdf } from "@/lib/useExportReportToPdf";
import toast from "react-hot-toast";

interface AttendanceData {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  grade: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  attendanceRate: number;
  attendanceStatus: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR" | "CRITICAL";
  recentAttendance: AttendanceRecord[];
  subjects: SubjectAttendance[];
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  subject: string;
  reason?: string;
  notes?: string;
}

interface SubjectAttendance {
  subjectId: string;
  subjectName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  attendanceRate: number;
}

export default function AttendanceReport() {
  const { contentRef, exportToPdf } = useExportReportToPdf();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [sortBy, setSortBy] = useState("attendanceRate");

  const handleExportPdf = async () => {
    try {
      await exportToPdf("Attendance_Report.pdf");
      toast.success("Report exported as PDF.");
    } catch {
      toast.error("Failed to export PDF.");
    }
  };

  // Fetch attendance data
  const { data: attendanceData, isLoading } = useQuery({
    queryKey: ["attendance-report", searchTerm, selectedGrade, selectedStatus, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (selectedGrade !== "all") params.append("grade", selectedGrade);
      if (selectedStatus !== "all") params.append("status", selectedStatus);
      if (dateRange !== "all") params.append("dateRange", dateRange);

      const response = await axios.get(`${API}/admin/reports/attendance?${params}`);
      return response.data;
    },
  });

  const attendanceRecords: AttendanceData[] = attendanceData?.data || [];

  // Filter and sort attendance records
  const filteredAndSortedRecords = useMemo(() => {
    let filtered = attendanceRecords;

    // Apply filters
    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.studentId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedGrade !== "all") {
      filtered = filtered.filter(record => record.grade === selectedGrade);
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter(record => record.attendanceStatus === selectedStatus);
    }

    // Sort records
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "attendanceRate":
          return b.attendanceRate - a.attendanceRate;
        case "absentDays":
          return b.absentDays - a.absentDays;
        case "presentDays":
          return b.presentDays - a.presentDays;
        case "studentName":
          return a.studentName.localeCompare(b.studentName);
        default:
          return 0;
      }
    });

    return filtered;
  }, [attendanceRecords, searchTerm, selectedGrade, selectedStatus, sortBy]);

  const getAttendanceStatusColor = (status: string) => {
    switch (status) {
      case "EXCELLENT":
        return "bg-green-100 text-green-800";
      case "GOOD":
        return "bg-blue-100 text-blue-800";
      case "AVERAGE":
        return "bg-yellow-100 text-yellow-800";
      case "POOR":
        return "bg-orange-100 text-orange-800";
      case "CRITICAL":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getAttendanceStatusIcon = (status: string) => {
    switch (status) {
      case "EXCELLENT":
        return <CheckCircle className="w-4 h-4" />;
      case "GOOD":
        return <TrendingUp className="w-4 h-4" />;
      case "AVERAGE":
        return <Minus className="w-4 h-4" />;
      case "POOR":
        return <TrendingDown className="w-4 h-4" />;
      case "CRITICAL":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  const getAttendanceRateColor = (rate: number) => {
    if (rate >= 95) return "text-green-600";
    if (rate >= 90) return "text-blue-600";
    if (rate >= 80) return "text-yellow-600";
    if (rate >= 70) return "text-orange-600";
    return "text-red-600";
  };

  const exportReport = () => {
    // Implementation for exporting report
    console.log("Exporting attendance report...");
  };

  const overallStats = useMemo(() => {
    if (filteredAndSortedRecords.length === 0) return null;

    const totalStudents = filteredAndSortedRecords.length;
    const totalDays = filteredAndSortedRecords.reduce((sum, record) => sum + record.totalDays, 0);
    const totalPresentDays = filteredAndSortedRecords.reduce((sum, record) => sum + record.presentDays, 0);
    const totalAbsentDays = filteredAndSortedRecords.reduce((sum, record) => sum + record.absentDays, 0);
    const totalLateDays = filteredAndSortedRecords.reduce((sum, record) => sum + record.lateDays, 0);
    const overallAttendanceRate = totalDays > 0 ? (totalPresentDays / totalDays) * 100 : 0;

    const statusCounts = {
      EXCELLENT: filteredAndSortedRecords.filter(r => r.attendanceStatus === "EXCELLENT").length,
      GOOD: filteredAndSortedRecords.filter(r => r.attendanceStatus === "GOOD").length,
      AVERAGE: filteredAndSortedRecords.filter(r => r.attendanceStatus === "AVERAGE").length,
      POOR: filteredAndSortedRecords.filter(r => r.attendanceStatus === "POOR").length,
      CRITICAL: filteredAndSortedRecords.filter(r => r.attendanceStatus === "CRITICAL").length,
    };

    return {
      totalStudents,
      totalDays,
      totalPresentDays,
      totalAbsentDays,
      totalLateDays,
      overallAttendanceRate: Math.round(overallAttendanceRate * 100) / 100,
      statusCounts,
    };
  }, [filteredAndSortedRecords]);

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
            <h1 className="text-3xl font-bold text-gray-900">Attendance Report</h1>
            <p className="text-gray-600 mt-1">Student attendance patterns and statistics</p>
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
              <Label>Attendance Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="EXCELLENT">Excellent</SelectItem>
                  <SelectItem value="GOOD">Good</SelectItem>
                  <SelectItem value="AVERAGE">Average</SelectItem>
                  <SelectItem value="POOR">Poor</SelectItem>
                  <SelectItem value="CRITICAL">Critical</SelectItem>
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
                  <SelectValue placeholder="Attendance Rate" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="attendanceRate">Attendance Rate</SelectItem>
                  <SelectItem value="absentDays">Absent Days</SelectItem>
                  <SelectItem value="presentDays">Present Days</SelectItem>
                  <SelectItem value="studentName">Student Name</SelectItem>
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
                  <p className="text-sm font-medium text-gray-600">Overall Attendance</p>
                  <p className="text-2xl font-bold text-green-600">{overallStats.overallAttendanceRate}%</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Present Days</p>
                  <p className="text-2xl font-bold text-blue-600">{overallStats.totalPresentDays}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Absent Days</p>
                  <p className="text-2xl font-bold text-red-600">{overallStats.totalAbsentDays}</p>
                </div>
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Attendance Status Overview */}
      {overallStats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Attendance Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Excellent (95%+)</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.EXCELLENT} students
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm">Good (90-94%)</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.GOOD} students
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Average (80-89%)</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.AVERAGE} students
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span className="text-sm">Poor (70-79%)</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.POOR} students
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm">Critical (&lt;70%)</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.CRITICAL} students
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="w-5 h-5" />
                Attendance Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Overall Attendance Rate</span>
                    <span>{overallStats.overallAttendanceRate}%</span>
                  </div>
                  <Progress value={overallStats.overallAttendanceRate} className="w-full" />
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Total Days</p>
                    <p className="font-medium">{overallStats.totalDays}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Present Days</p>
                    <p className="font-medium text-green-600">{overallStats.totalPresentDays}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Absent Days</p>
                    <p className="font-medium text-red-600">{overallStats.totalAbsentDays}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Late Days</p>
                    <p className="font-medium text-yellow-600">{overallStats.totalLateDays}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Attendance Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Student Attendance Details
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
          ) : filteredAndSortedRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Total Days</TableHead>
                    <TableHead>Present</TableHead>
                    <TableHead>Absent</TableHead>
                    <TableHead>Late</TableHead>
                    <TableHead>Attendance Rate</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{record.studentName}</div>
                          <div className="text-sm text-gray-500">{record.studentId}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.grade}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{record.totalDays}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-green-600">{record.presentDays}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-red-600">{record.absentDays}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-yellow-600">{record.lateDays}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getAttendanceRateColor(record.attendanceRate)}`}>
                            {record.attendanceRate.toFixed(1)}%
                          </span>
                          <Progress value={record.attendanceRate} className="w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getAttendanceStatusColor(record.attendanceStatus)}>
                          {getAttendanceStatusIcon(record.attendanceStatus)}
                          <span className="ml-1">{record.attendanceStatus}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/dashboard/admin/reports/academic/attendance/${record.id}`}>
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
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance data found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedGrade !== "all" || selectedStatus !== "all"
                  ? "Try adjusting your filters"
                  : "No attendance data available"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 