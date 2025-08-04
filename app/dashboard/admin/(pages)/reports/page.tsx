"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  Users, 
  DollarSign, 
  GraduationCap, 
  BookOpen, 
  TrendingUp,
  FileText,
  Calendar,
  Target,
  PieChart,
  Activity,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  Circle,
  Eye,
  Download,
  Filter,
  Folder
} from "lucide-react";
import Link from "next/link";

interface ReportCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  reports: Report[];
}

interface Report {
  id: string;
  title: string;
  description: string;
  url: string;
  priority: "high" | "medium" | "low";
  icon: React.ComponentType<any>;
}

const reportCategories: ReportCategory[] = [
  {
    id: "academic",
    title: "Academic Reports",
    description: "Student performance, exam results, and progress tracking",
    icon: GraduationCap,
    color: "bg-blue-500",
    reports: [
      {
        id: "student-performance",
        title: "Student Performance Report",
        description: "Individual student progress across subjects",
        url: "/dashboard/admin/reports/academic/student-performance",
        priority: "high",
        icon: TrendingUp,
      },
      {
        id: "class-performance",
        title: "Class Performance Report",
        description: "Overall class performance and rankings",
        url: "/dashboard/admin/reports/academic/class-performance",
        priority: "high",
        icon: BarChart3,
      },
      {
        id: "exam-results",
        title: "Exam Results Report",
        description: "Detailed exam performance with statistics",
        url: "/dashboard/admin/reports/academic/exam-results",
        priority: "high",
        icon: FileText,
      },
      {
        id: "attendance",
        title: "Attendance Report",
        description: "Student attendance patterns and statistics",
        url: "/dashboard/admin/reports/academic/attendance",
        priority: "high",
        icon: Calendar,
      },
      {
        id: "teacher-performance",
        title: "Teacher Performance Report",
        description: "Teacher effectiveness and student outcomes",
        url: "/dashboard/admin/reports/academic/teacher-performance",
        priority: "medium",
        icon: Users,
      },
    ],
  },
  {
    id: "financial",
    title: "Financial Reports",
    description: "Revenue, fees, sponsorships, and financial analysis",
    icon: DollarSign,
    color: "bg-green-500",
    reports: [
      {
        id: "revenue",
        title: "Revenue Report",
        description: "Total income from fees and sponsorships",
        url: "/dashboard/admin/reports/financial/revenue",
        priority: "high",
        icon: TrendingUp,
      },
      {
        id: "fee-collection",
        title: "Fee Collection Report",
        description: "Fee collection status and outstanding amounts",
        url: "/dashboard/admin/reports/financial/fee-collection",
        priority: "high",
        icon: CheckCircle,
      },
      {
        id: "sponsor-payment",
        title: "Sponsor Payment Report",
        description: "Sponsor contributions and payment history",
        url: "/dashboard/admin/reports/financial/sponsor-payment",
        priority: "high",
        icon: Award,
      },
      {
        id: "student-fee",
        title: "Student Fee Report",
        description: "Individual student fee status and payment history",
        url: "/dashboard/admin/reports/financial/student-fee",
        priority: "medium",
        icon: Users,
      },
      {
        id: "financial-summary",
        title: "Financial Summary Report",
        description: "Overall financial health and trends",
        url: "/dashboard/admin/reports/financial/financial-summary",
        priority: "high",
        icon: PieChart,
      },
    ],
  },
  {
    id: "student-management",
    title: "Student Management Reports",
    description: "Enrollment, demographics, and student information",
    icon: Users,
    color: "bg-purple-500",
    reports: [
      {
        id: "student-enrollment",
        title: "Student Enrollment Report",
        description: "Enrollment statistics and trends",
        url: "/dashboard/admin/reports/student-management/enrollment",
        priority: "high",
        icon: TrendingUp,
      },
      {
        id: "student-demographics",
        title: "Student Demographics Report",
        description: "Age, gender, location distribution",
        url: "/dashboard/admin/reports/student-management/demographics",
        priority: "medium",
        icon: PieChart,
      },
      {
        id: "student-status",
        title: "Student Status Report",
        description: "Active, inactive, graduated students",
        url: "/dashboard/admin/reports/student-management/status",
        priority: "medium",
        icon: Activity,
      },
      {
        id: "parent-information",
        title: "Parent Information Report",
        description: "Parent contact and family details",
        url: "/dashboard/admin/reports/student-management/parent-info",
        priority: "medium",
        icon: Users,
      },
    ],
  },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "high":
      return "bg-red-100 text-red-800";
    case "medium":
      return "bg-yellow-100 text-yellow-800";
    case "low":
      return "bg-green-100 text-green-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getPriorityIcon = (priority: string) => {
  switch (priority) {
    case "high":
      return <AlertCircle className="w-4 h-4" />;
    case "medium":
      return <Clock className="w-4 h-4" />;
    case "low":
      return <CheckCircle className="w-4 h-4" />;
    default:
      return <Circle className="w-4 h-4" />;
  }
};

export default function ReportsPage() {
  const totalReports = reportCategories.reduce((sum, category) => sum + category.reports.length, 0);
  const highPriorityReports = reportCategories.reduce((sum, category) => 
    sum + category.reports.filter(report => report.priority === "high").length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Comprehensive reporting system with {totalReports} reports across {reportCategories.length} categories
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
          <Button>
            <BarChart3 className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Reports</p>
                <p className="text-2xl font-bold text-gray-900">{totalReports}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Priority</p>
                <p className="text-2xl font-bold text-red-600">{highPriorityReports}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-gray-900">{reportCategories.length}</p>
              </div>
              <Folder className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-2xl font-bold text-gray-900">Today</p>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Categories */}
      <div className="space-y-8">
        {reportCategories.map((category) => (
          <Card key={category.id}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${category.color}`}>
                  <category.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">{category.title}</CardTitle>
                  <p className="text-gray-600">{category.description}</p>
                </div>
                <Badge variant="outline" className="ml-auto">
                  {category.reports.length} reports
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {category.reports.map((report) => (
                  <Card key={report.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <report.icon className="w-5 h-5 text-gray-600" />
                          <h3 className="font-medium text-gray-900">{report.title}</h3>
                        </div>
                        <Badge className={getPriorityColor(report.priority)}>
                          {getPriorityIcon(report.priority)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">{report.description}</p>
                      <div className="flex gap-2">
                        <Link href={report.url}>
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </Link>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-1" />
                          Export
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-16 flex-col gap-2">
              <BarChart3 className="w-6 h-6" />
              <span>Generate Custom Report</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-2">
              <Download className="w-6 h-6" />
              <span>Export All Reports</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-2">
              <Filter className="w-6 h-6" />
              <span>Advanced Filters</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 