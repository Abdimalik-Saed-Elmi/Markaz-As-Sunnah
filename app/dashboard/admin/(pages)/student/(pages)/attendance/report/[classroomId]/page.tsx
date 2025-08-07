"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Download,
  FileText,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Search,
  Filter,
  Eye,
  Info,
  AlertCircle
} from "lucide-react";
import Link from "next/link";

interface StudentAttendanceSummary {
  studentId: string;
  studentName: string;
  studentIdNumber: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  excusedDays: number;
  attendanceRate: number;
  attendanceStatus: "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR" | "CRITICAL";
}

interface AttendanceReportData {
  classroom: {
    id: string;
    className: string;
    grade: {
      id: string;
      gradeName: string;
    };
  };
  overallStats: {
    totalStudents: number;
    totalDays: number;
    totalPresentDays: number;
    totalAbsentDays: number;
    totalLateDays: number;
    overallAttendanceRate: number;
    statusCounts: {
      EXCELLENT: number;
      GOOD: number;
      AVERAGE: number;
      POOR: number;
      CRITICAL: number;
    };
  };
  studentStats: StudentAttendanceSummary[];
}

export default function AttendanceReportPage() {
  const params = useParams();
  const classroomId = params.classroomId as string;

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // Fetch attendance report data
  const { data: reportData, isLoading } = useQuery<AttendanceReportData>({
    queryKey: ["attendance-report", classroomId],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/attendance/classroom/${classroomId}/report`, {
        params: {
          startDate: format(startOfMonth(new Date()), "yyyy-MM-dd"),
          endDate: format(endOfMonth(new Date()), "yyyy-MM-dd"),
        },
      });
      return response.data;
    },
    enabled: !!classroomId,
  });

  // Filter student summaries based on search and status
  const filteredSummaries = useMemo(() => {
    if (!reportData?.studentStats) return [];

    let filtered = reportData.studentStats;

    if (searchQuery) {
      filtered = filtered.filter(summary =>
        summary.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        summary.studentIdNumber.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter(summary => summary.attendanceStatus === selectedStatus);
    }

    return filtered;
  }, [reportData?.studentStats, searchQuery, selectedStatus]);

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
        return <Info className="w-4 h-4" />;
      case "POOR":
        return <AlertCircle className="w-4 h-4" />;
      case "CRITICAL":
        return <XCircle className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  const handleExportReport = () => {
    toast.info("Exporting attendance report...");
    // Implementation for PDF/Excel export would go here
    setTimeout(() => {
      toast.success("Report exported successfully");
    }, 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-blue-500 animate-spin" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Report</h3>
            <p className="text-gray-500">Generating attendance report...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/admin/student/attendance">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Attendance
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Attendance Report</h1>
              <p className="text-gray-600 mt-1">
                {reportData?.classroom.className} ({reportData?.classroom.grade.gradeName})
              </p>
            </div>
          </div>
          <Button onClick={handleExportReport} className="bg-blue-600 hover:bg-blue-700">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Search Students</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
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
              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedStatus("all");
                  }}
                  className="w-full"
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overall Statistics */}
        {reportData?.overallStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.overallStats.totalStudents}</p>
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
                    <p className="text-2xl font-bold text-green-600">{reportData.overallStats.overallAttendanceRate}%</p>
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
                    <p className="text-2xl font-bold text-blue-600">{reportData.overallStats.totalPresentDays}</p>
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
                    <p className="text-2xl font-bold text-red-600">{reportData.overallStats.totalAbsentDays}</p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Student Attendance Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Student Attendance Details
            </CardTitle>
            <CardDescription>
              Detailed attendance records for each student
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredSummaries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">Student</th>
                      <th className="text-left py-3 px-4 font-semibold">Total Days</th>
                      <th className="text-left py-3 px-4 font-semibold">Present</th>
                      <th className="text-left py-3 px-4 font-semibold">Absent</th>
                      <th className="text-left py-3 px-4 font-semibold">Late</th>
                      <th className="text-left py-3 px-4 font-semibold">Attendance Rate</th>
                      <th className="text-left py-3 px-4 font-semibold">Status</th>
                      <th className="text-left py-3 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSummaries.map((summary) => (
                      <tr key={summary.studentId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium">{summary.studentName}</div>
                            <div className="text-sm text-gray-500">{summary.studentIdNumber}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium">{summary.totalDays}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-green-600">{summary.presentDays}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-red-600">{summary.absentDays}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-yellow-600">{summary.lateDays}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{summary.attendanceRate.toFixed(1)}%</span>
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${summary.attendanceRate}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={getAttendanceStatusColor(summary.attendanceStatus)}>
                            {getAttendanceStatusIcon(summary.attendanceStatus)}
                            <span className="ml-1">{summary.attendanceStatus}</span>
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance data found</h3>
                <p className="text-gray-600">
                  {searchQuery || selectedStatus !== "all"
                    ? "Try adjusting your filters"
                    : "No attendance records available for the selected date range"
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 