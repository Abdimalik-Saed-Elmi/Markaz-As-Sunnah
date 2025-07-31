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
  DollarSign, 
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
  Clock,
  XCircle,
  CreditCard,
  Receipt,
  FileText,
  Circle
} from "lucide-react";
import Link from "next/link";

interface FeeCollectionData {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  grade: string;
  totalFeeAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  paymentPercentage: number;
  lastPaymentDate: string;
  paymentStatus: "PAID" | "PARTIAL" | "UNPAID" | "OVERDUE";
  paymentHistory: PaymentRecord[];
  feeAssignments: FeeAssignment[];
}

interface PaymentRecord {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber: string;
  status: string;
  description?: string;
}

interface FeeAssignment {
  id: string;
  feeType: string;
  amount: number;
  dueDate: string;
  status: string;
  frequency: string;
}

export default function FeeCollectionReport() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [sortBy, setSortBy] = useState("outstandingAmount");

  // Fetch fee collection data
  const { data: feeData, isLoading } = useQuery({
    queryKey: ["fee-collection", searchTerm, selectedGrade, selectedStatus, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (selectedGrade !== "all") params.append("grade", selectedGrade);
      if (selectedStatus !== "all") params.append("status", selectedStatus);
      if (dateRange !== "all") params.append("dateRange", dateRange);

      const response = await axios.get(`${API}/admin/reports/fee-collection?${params}`);
      return response.data;
    },
  });

  const feeCollections: FeeCollectionData[] = feeData?.data || [];

  // Filter and sort fee collections
  const filteredAndSortedCollections = useMemo(() => {
    let filtered = feeCollections;

    // Apply filters
    if (searchTerm) {
      filtered = filtered.filter(collection => 
        collection.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        collection.studentId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedGrade !== "all") {
      filtered = filtered.filter(collection => collection.grade === selectedGrade);
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter(collection => collection.paymentStatus === selectedStatus);
    }

    // Sort collections
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "outstandingAmount":
          return b.outstandingAmount - a.outstandingAmount;
        case "paymentPercentage":
          return b.paymentPercentage - a.paymentPercentage;
        case "totalFeeAmount":
          return b.totalFeeAmount - a.totalFeeAmount;
        case "lastPaymentDate":
          return new Date(b.lastPaymentDate).getTime() - new Date(a.lastPaymentDate).getTime();
        case "studentName":
          return a.studentName.localeCompare(b.studentName);
        default:
          return 0;
      }
    });

    return filtered;
  }, [feeCollections, searchTerm, selectedGrade, selectedStatus, sortBy]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-green-100 text-green-800";
      case "PARTIAL":
        return "bg-yellow-100 text-yellow-800";
      case "UNPAID":
        return "bg-gray-100 text-gray-800";
      case "OVERDUE":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PAID":
        return <CheckCircle className="w-4 h-4" />;
      case "PARTIAL":
        return <Clock className="w-4 h-4" />;
      case "UNPAID":
        return <XCircle className="w-4 h-4" />;
      case "OVERDUE":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  const getPaymentPercentageColor = (percentage: number) => {
    if (percentage >= 100) return "text-green-600";
    if (percentage >= 75) return "text-blue-600";
    if (percentage >= 50) return "text-yellow-600";
    if (percentage >= 25) return "text-orange-600";
    return "text-red-600";
  };

  const exportReport = () => {
    // Implementation for exporting report
    console.log("Exporting fee collection report...");
  };

  const overallStats = useMemo(() => {
    if (filteredAndSortedCollections.length === 0) return null;

    const totalStudents = filteredAndSortedCollections.length;
    const totalFeeAmount = filteredAndSortedCollections.reduce((sum, collection) => sum + collection.totalFeeAmount, 0);
    const totalPaidAmount = filteredAndSortedCollections.reduce((sum, collection) => sum + collection.paidAmount, 0);
    const totalOutstandingAmount = filteredAndSortedCollections.reduce((sum, collection) => sum + collection.outstandingAmount, 0);
    const overallPaymentPercentage = totalFeeAmount > 0 ? (totalPaidAmount / totalFeeAmount) * 100 : 0;

    const statusCounts = {
      PAID: filteredAndSortedCollections.filter(c => c.paymentStatus === "PAID").length,
      PARTIAL: filteredAndSortedCollections.filter(c => c.paymentStatus === "PARTIAL").length,
      UNPAID: filteredAndSortedCollections.filter(c => c.paymentStatus === "UNPAID").length,
      OVERDUE: filteredAndSortedCollections.filter(c => c.paymentStatus === "OVERDUE").length,
    };

    return {
      totalStudents,
      totalFeeAmount,
      totalPaidAmount,
      totalOutstandingAmount,
      overallPaymentPercentage: Math.round(overallPaymentPercentage * 100) / 100,
      statusCounts,
    };
  }, [filteredAndSortedCollections]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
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
            <h1 className="text-3xl font-bold text-gray-900">Fee Collection Report</h1>
            <p className="text-gray-600 mt-1">Fee collection status and outstanding amounts</p>
          </div>
        </div>
        <div className="flex gap-2">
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
              <Label>Grade</Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger>
                  <SelectValue placeholder="All Grades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades</SelectItem>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Payment Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="PARTIAL">Partial</SelectItem>
                  <SelectItem value="UNPAID">Unpaid</SelectItem>
                  <SelectItem value="OVERDUE">Overdue</SelectItem>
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
                  <SelectValue placeholder="Outstanding Amount" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="outstandingAmount">Outstanding Amount</SelectItem>
                  <SelectItem value="paymentPercentage">Payment Percentage</SelectItem>
                  <SelectItem value="totalFeeAmount">Total Fee Amount</SelectItem>
                  <SelectItem value="lastPaymentDate">Last Payment Date</SelectItem>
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
                  <p className="text-sm font-medium text-gray-600">Total Fee Amount</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(overallStats.totalFeeAmount)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Paid</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(overallStats.totalPaidAmount)}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Outstanding</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(overallStats.totalOutstandingAmount)}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payment Status Overview */}
      {overallStats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Payment Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Paid</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.PAID} students
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Partial</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.PARTIAL} students
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                    <span className="text-sm">Unpaid</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.UNPAID} students
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm">Overdue</span>
                  </div>
                  <span className="text-sm font-medium">
                    {overallStats.statusCounts.OVERDUE} students
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="w-5 h-5" />
                Payment Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Overall Payment Rate</span>
                    <span>{overallStats.overallPaymentPercentage}%</span>
                  </div>
                  <Progress value={overallStats.overallPaymentPercentage} className="w-full" />
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Total Fee Amount</p>
                    <p className="font-medium">{formatCurrency(overallStats.totalFeeAmount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Total Paid</p>
                    <p className="font-medium text-green-600">{formatCurrency(overallStats.totalPaidAmount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Outstanding</p>
                    <p className="font-medium text-red-600">{formatCurrency(overallStats.totalOutstandingAmount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Collection Rate</p>
                    <p className="font-medium">{overallStats.overallPaymentPercentage}%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Fee Collection Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Fee Collection Details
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
          ) : filteredAndSortedCollections.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Total Fee</TableHead>
                    <TableHead>Paid Amount</TableHead>
                    <TableHead>Outstanding</TableHead>
                    <TableHead>Payment %</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Payment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedCollections.map((collection) => (
                    <TableRow key={collection.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{collection.studentName}</div>
                          <div className="text-sm text-gray-500">{collection.studentId}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{collection.grade}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{formatCurrency(collection.totalFeeAmount)}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-green-600">{formatCurrency(collection.paidAmount)}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-red-600">{formatCurrency(collection.outstandingAmount)}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getPaymentPercentageColor(collection.paymentPercentage)}`}>
                            {collection.paymentPercentage.toFixed(1)}%
                          </span>
                          <Progress value={collection.paymentPercentage} className="w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(collection.paymentStatus)}>
                          {getStatusIcon(collection.paymentStatus)}
                          <span className="ml-1">{collection.paymentStatus}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {collection.lastPaymentDate 
                            ? new Date(collection.lastPaymentDate).toLocaleDateString()
                            : "No payments"
                          }
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/dashboard/admin/reports/financial/fee-collection/${collection.id}`}>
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
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No fee collection data found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedGrade !== "all" || selectedStatus !== "all"
                  ? "Try adjusting your filters"
                  : "No fee collection data available"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 