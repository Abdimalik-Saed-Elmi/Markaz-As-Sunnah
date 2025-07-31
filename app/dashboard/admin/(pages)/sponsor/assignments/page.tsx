"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Users, Calendar, DollarSign, Edit, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";

interface SponsorAssignment {
  id: string;
  sponsor: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    organization?: string;
    sponsorType: string;
  };
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    email?: string;
    phone?: string;
  };
  sponsorshipType: string;
  monthlyAmount: number;
  startDate: string;
  endDate?: string;
  status: string;
  notes?: string;
  paymentMethod?: string;
  paymentFrequency: string;
  lastPaymentDate?: string;
  nextPaymentDate?: string;
  totalPaid: number;
  createdAt: string;
}

export default function SponsorAssignmentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sponsorFilter, setSponsorFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  // Fetch assignments
  const { data: assignmentsData, isLoading } = useQuery({
    queryKey: ["sponsor-assignments", search, statusFilter, sponsorFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });

      if (search) params.append("search", search);
      if (statusFilter && statusFilter !== "all") params.append("status", statusFilter);
      if (sponsorFilter && sponsorFilter !== "all") params.append("sponsorId", sponsorFilter);

      const response = await axios.get(`${API}/admin/sponsor/assign?${params}`);
      return response.data;
    },
  });

  const assignments = assignmentsData?.data || [];
  const pagination = assignmentsData?.pagination;

  // Terminate assignment mutation
  const terminateAssignmentMutation = useMutation({
    mutationFn: async (assignmentId: string) => {
      const response = await axios.delete(`${API}/admin/sponsor/assign/${assignmentId}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Sponsorship assignment terminated successfully");
      queryClient.invalidateQueries({ queryKey: ["sponsor-assignments"] });
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to terminate assignment");
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "SUSPENDED":
        return "bg-orange-100 text-orange-800";
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      case "TERMINATED":
        return "bg-red-100 text-red-800";
      case "EXPIRED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSponsorshipTypeColor = (type: string) => {
    switch (type) {
      case "FULL_TUITION":
        return "bg-purple-100 text-purple-800";
      case "PARTIAL_TUITION":
        return "bg-blue-100 text-blue-800";
      case "BOOKS_MATERIALS":
        return "bg-green-100 text-green-800";
      case "TRANSPORTATION":
        return "bg-orange-100 text-orange-800";
      case "MEALS":
        return "bg-pink-100 text-pink-800";
      case "FULL_SUPPORT":
        return "bg-indigo-100 text-indigo-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleTerminateAssignment = (assignmentId: string) => {
    if (confirm("Are you sure you want to terminate this sponsorship assignment?")) {
      terminateAssignmentMutation.mutate(assignmentId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sponsor Assignments</h1>
          <p className="text-gray-600 mt-2">Manage sponsor-student relationships</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/admin/sponsor">
            <Button variant="outline" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              View Sponsors
            </Button>
          </Link>
          <Link href="/dashboard/admin/sponsor/assignments/add">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Assign Student
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search assignments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="SUSPENDED">Suspended</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="TERMINATED">Terminated</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sponsor
              </label>
              <Select value={sponsorFilter} onValueChange={setSponsorFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Sponsors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sponsors</SelectItem>
                  {/* This would be populated with actual sponsors */}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setSponsorFilter("all");
                  setPage(1);
                }}
                variant="outline"
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assignments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sponsor Assignments</CardTitle>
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
          ) : assignments.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sponsor</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Next Payment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((assignment: SponsorAssignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {assignment.sponsor.firstName} {assignment.sponsor.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {assignment.sponsor.organization || assignment.sponsor.email}
                          </div>
                          <Badge variant="outline" className="text-xs mt-1">
                            {assignment.sponsor.sponsorType}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {assignment.student.firstName} {assignment.student.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {assignment.student.studentId}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getSponsorshipTypeColor(assignment.sponsorshipType)}>
                          {assignment.sponsorshipType.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">${assignment.monthlyAmount}</div>
                        <div className="text-sm text-gray-500">
                          {assignment.paymentFrequency.toLowerCase()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(assignment.status)}>
                          {assignment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {format(new Date(assignment.startDate), "MMM dd, yyyy")}
                        </div>
                        {assignment.endDate && (
                          <div className="text-xs text-gray-500">
                            to {format(new Date(assignment.endDate), "MMM dd, yyyy")}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {assignment.nextPaymentDate ? (
                          <div className="text-sm">
                            {format(new Date(assignment.nextPaymentDate), "MMM dd, yyyy")}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">Not set</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/dashboard/admin/sponsor/assignments/${assignment.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/admin/sponsor/assignments/${assignment.id}/edit`}>
                            <Button variant="outline" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          {assignment.status === "ACTIVE" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleTerminateAssignment(assignment.id)}
                              disabled={terminateAssignmentMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
                          <p className="text-gray-600 mb-4">
              {search || (statusFilter !== "all") || (sponsorFilter !== "all")
                ? "Try adjusting your filters"
                : "Get started by assigning a student to a sponsor"}
            </p>
              <Link href="/dashboard/admin/sponsor/assignments/add">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Assign Student
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-600">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(page + 1)}
            disabled={page === pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
} 