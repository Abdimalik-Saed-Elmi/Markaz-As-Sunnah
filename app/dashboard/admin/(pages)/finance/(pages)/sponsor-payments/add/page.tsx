"use client";

import React, { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, DollarSign, Users, Calendar, FileText, Info, Search, X, Check } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { sponsorPaymentSchema } from "@/app/validationSchema/sponsorPaymentSchema";
import type { z } from "zod";

type FormData = z.infer<typeof sponsorPaymentSchema>;

interface SponsorAssignment {
  id: string;
  monthlyAmount: number;
  totalPaid: number;
  startDate: string;
  endDate?: string;
  status: string;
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
  };
}

export default function AddSponsorPaymentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedAssignment, setSelectedAssignment] = useState<SponsorAssignment | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssignments, setSelectedAssignments] = useState<string[]>([]);
  const [isMultiSelect, setIsMultiSelect] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(sponsorPaymentSchema),
    defaultValues: {
      sponsorStudentId: "",
      amount: 0,
      paymentDate: new Date().toISOString().split('T')[0],
      status: "COMPLETED",
    },
  });

  // Fetch active sponsor assignments
  const { data: assignmentsData, isLoading: assignmentsLoading } = useQuery({
    queryKey: ["sponsor-assignments-active"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/sponsor/assign?status=ACTIVE&limit=100`);
      return response.data;
    },
  });

  const assignments = assignmentsData?.data || [];

  // Filter assignments based on search term
  const filteredAssignments = useMemo(() => {
    if (!searchTerm) return assignments;
    
    return assignments.filter((assignment: SponsorAssignment) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        assignment.sponsor.firstName.toLowerCase().includes(searchLower) ||
        assignment.sponsor.lastName.toLowerCase().includes(searchLower) ||
        assignment.sponsor.organization?.toLowerCase().includes(searchLower) ||
        assignment.student.firstName.toLowerCase().includes(searchLower) ||
        assignment.student.lastName.toLowerCase().includes(searchLower) ||
        assignment.student.studentId.toLowerCase().includes(searchLower) ||
        assignment.student.email?.toLowerCase().includes(searchLower)
      );
    });
  }, [assignments, searchTerm]);

  // Create payment mutation
  const createPaymentMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await axios.post(`${API}/admin/sponsor/payments`, data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Payment recorded successfully");
      queryClient.invalidateQueries({ queryKey: ["sponsor-payments"] });
      queryClient.invalidateQueries({ queryKey: ["sponsor-assignments"] });
      router.push("/dashboard/admin/finance/sponsor-payments");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to record payment");
    },
  });

  const onSubmit = (data: FormData) => {
    if (!data.sponsorStudentId) {
      toast.error("Please select a sponsor-student assignment");
      return;
    }
    createPaymentMutation.mutate(data);
  };

  const handleAssignmentChange = (assignmentId: string) => {
    const assignment = assignments.find((a: SponsorAssignment) => a.id === assignmentId);
    setSelectedAssignment(assignment || null);
    form.setValue("sponsorStudentId", assignmentId);
  };

  const handleMultiSelectToggle = (assignmentId: string) => {
    setSelectedAssignments(prev => {
      if (prev.includes(assignmentId)) {
        return prev.filter(id => id !== assignmentId);
      } else {
        return [...prev, assignmentId];
      }
    });
  };

  const clearMultiSelection = () => {
    setSelectedAssignments([]);
    setIsMultiSelect(false);
  };

  const getSelectedAssignmentsTotal = () => {
    return selectedAssignments.reduce((total, assignmentId) => {
      const assignment = assignments.find((a: SponsorAssignment) => a.id === assignmentId);
      return total + (assignment?.monthlyAmount || 0);
    }, 0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "SUSPENDED":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/finance/sponsor-payments">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Payments
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Record Sponsor Payment</h1>
          <p className="text-gray-600 mt-2">Add a new sponsor payment for student fees</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Assignment Selection Mode */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Assignment Selection Mode</Label>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="multiSelect"
                        checked={isMultiSelect}
                        onCheckedChange={(checked) => {
                          setIsMultiSelect(checked as boolean);
                          if (!checked) {
                            clearMultiSelection();
                          }
                        }}
                      />
                      <label htmlFor="multiSelect" className="text-sm font-medium">
                        Multi-Select Mode
                      </label>
                    </div>
                  </div>
                </div>

                {/* Search Bar */}
                <div className="space-y-2">
                  <Label>Search Assignments</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search by sponsor name, student name, ID, or organization..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                    {searchTerm && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSearchTerm("")}
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Assignment Selection */}
                <div className="space-y-2">
                  <Label htmlFor="sponsorStudentId">
                    {isMultiSelect ? "Select Multiple Assignments" : "Sponsor-Student Assignment *"}
                  </Label>
                  
                  {isMultiSelect ? (
                    <div className="space-y-3">
                      <ScrollArea className="h-64 border rounded-md p-2">
                        {assignmentsLoading ? (
                          <div className="text-center py-8 text-gray-500">Loading assignments...</div>
                        ) : filteredAssignments.length > 0 ? (
                          <div className="space-y-2">
                            {filteredAssignments.map((assignment: SponsorAssignment) => (
                              <div
                                key={assignment.id}
                                className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                  selectedAssignments.includes(assignment.id)
                                    ? "bg-blue-50 border-blue-200"
                                    : "bg-white border-gray-200 hover:bg-gray-50"
                                }`}
                                onClick={() => handleMultiSelectToggle(assignment.id)}
                              >
                                <Checkbox
                                  checked={selectedAssignments.includes(assignment.id)}
                                  onCheckedChange={() => handleMultiSelectToggle(assignment.id)}
                                />
                                <div className="flex-1">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <div className="font-medium">
                                        {assignment.sponsor.firstName} {assignment.sponsor.lastName}
                                        {assignment.sponsor.organization && (
                                          <span className="text-sm text-gray-500 ml-2">
                                            ({assignment.sponsor.organization})
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-sm text-gray-600">
                                        → {assignment.student.firstName} {assignment.student.lastName} 
                                        <span className="font-mono ml-1">({assignment.student.studentId})</span>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <div className="text-sm font-medium text-green-600">
                                        ${assignment.monthlyAmount}
                                      </div>
                                      <div className="text-xs text-gray-500">
                                        Total: ${assignment.totalPaid}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500">
                            {searchTerm ? "No assignments match your search" : "No active assignments found"}
                          </div>
                        )}
                      </ScrollArea>
                      
                      {selectedAssignments.length > 0 && (
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-blue-900">
                              Selected: {selectedAssignments.length} assignment(s)
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={clearMultiSelection}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <X className="w-3 h-3 mr-1" />
                              Clear
                            </Button>
                          </div>
                          <div className="text-sm text-blue-700">
                            Total Monthly Amount: <span className="font-medium">${getSelectedAssignmentsTotal().toLocaleString()}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Select
                      value={form.watch("sponsorStudentId")}
                      onValueChange={handleAssignmentChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select sponsor-student assignment" />
                      </SelectTrigger>
                      <SelectContent>
                        {assignmentsLoading ? (
                          <SelectItem value="loading" disabled>Loading assignments...</SelectItem>
                        ) : filteredAssignments.length > 0 ? (
                          filteredAssignments.map((assignment: SponsorAssignment) => (
                            <SelectItem key={assignment.id} value={assignment.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {assignment.sponsor.firstName} {assignment.sponsor.lastName}
                                  {assignment.sponsor.organization && (
                                    <span className="text-sm text-gray-500 ml-2">
                                      ({assignment.sponsor.organization})
                                    </span>
                                  )}
                                </span>
                                <span className="text-sm text-gray-500">
                                  → {assignment.student.firstName} {assignment.student.lastName} ({assignment.student.studentId})
                                </span>
                                <span className="text-xs text-green-600">
                                  Monthly: ${assignment.monthlyAmount} | Total: ${assignment.totalPaid}
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-assignments" disabled>
                            {searchTerm ? "No assignments match your search" : "No active assignments found"}
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  )}
                  
                  {!isMultiSelect && form.formState.errors.sponsorStudentId && (
                    <p className="text-sm text-red-600">{form.formState.errors.sponsorStudentId.message}</p>
                  )}
                </div>

                {/* Amount */}
                <div className="space-y-2">
                  <Label htmlFor="amount">Payment Amount *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="pl-10"
                      {...form.register("amount", { valueAsNumber: true })}
                    />
                  </div>
                  {form.formState.errors.amount && (
                    <p className="text-sm text-red-600">{form.formState.errors.amount.message}</p>
                  )}
                </div>

                {/* Payment Date */}
                <div className="space-y-2">
                  <Label htmlFor="paymentDate">Payment Date *</Label>
                  <Input
                    id="paymentDate"
                    type="date"
                    {...form.register("paymentDate")}
                  />
                  {form.formState.errors.paymentDate && (
                    <p className="text-sm text-red-600">{form.formState.errors.paymentDate.message}</p>
                  )}
                </div>

                {/* Payment Method */}
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <Select
                    value={form.watch("paymentMethod")}
                    onValueChange={(value) => form.setValue("paymentMethod", value as "CASH" | "BANK_TRANSFER" | "CHECK" | "CREDIT_CARD" | "DEBIT_CARD" | "MOBILE_MONEY" | "OTHER")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                      <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                      <SelectItem value="DEBIT_CARD">Debit Card</SelectItem>
                      <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                      <SelectItem value="CHECK">Check</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.paymentMethod && (
                    <p className="text-sm text-red-600">{form.formState.errors.paymentMethod.message}</p>
                  )}
                </div>

                {/* Reference Number */}
                <div className="space-y-2">
                  <Label htmlFor="referenceNumber">Reference Number</Label>
                  <Input
                    id="referenceNumber"
                    placeholder="Transaction ID, check number, etc."
                    {...form.register("referenceNumber")}
                  />
                  {form.formState.errors.referenceNumber && (
                    <p className="text-sm text-red-600">{form.formState.errors.referenceNumber.message}</p>
                  )}
                </div>

                {/* Status */}
                <div className="space-y-2">
                  <Label htmlFor="status">Payment Status</Label>
                  <Select
                    value={form.watch("status")}
                    onValueChange={(value) => form.setValue("status", value as "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED" | "REFUNDED")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="FAILED">Failed</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      <SelectItem value="REFUNDED">Refunded</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.status && (
                    <p className="text-sm text-red-600">{form.formState.errors.status.message}</p>
                  )}
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Additional notes about this payment..."
                    {...form.register("description")}
                  />
                  {form.formState.errors.description && (
                    <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>
                  )}
                </div>

                {/* Receipt URL */}
                <div className="space-y-2">
                  <Label htmlFor="receiptUrl">Receipt URL</Label>
                  <Input
                    id="receiptUrl"
                    type="url"
                    placeholder="https://example.com/receipt.pdf"
                    {...form.register("receiptUrl")}
                  />
                  {form.formState.errors.receiptUrl && (
                    <p className="text-sm text-red-600">{form.formState.errors.receiptUrl.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    disabled={createPaymentMutation.isPending}
                    className="flex-1"
                  >
                    {createPaymentMutation.isPending ? "Recording..." : "Record Payment"}
                  </Button>
                  <Link href="/dashboard/admin/finance/sponsor-payments">
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Multi-Selection Summary */}
          {isMultiSelect && selectedAssignments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Multi-Selection Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-center mb-3">
                    <div className="text-2xl font-bold text-blue-600">{selectedAssignments.length}</div>
                    <div className="text-sm text-blue-700">Assignments Selected</div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Total Monthly Amount:</span>
                      <span className="font-medium text-blue-600">${getSelectedAssignmentsTotal().toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average per Assignment:</span>
                      <span className="font-medium">${(getSelectedAssignmentsTotal() / selectedAssignments.length).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Selected Assignments</h4>
                  <ScrollArea className="h-32">
                    <div className="space-y-2">
                      {selectedAssignments.map((assignmentId) => {
                        const assignment = assignments.find((a: SponsorAssignment) => a.id === assignmentId);
                        if (!assignment) return null;
                        return (
                          <div key={assignmentId} className="text-sm p-2 bg-gray-50 rounded">
                            <div className="font-medium">
                              {assignment.sponsor.firstName} {assignment.sponsor.lastName}
                            </div>
                            <div className="text-gray-600">
                              → {assignment.student.firstName} {assignment.student.lastName}
                            </div>
                            <div className="text-green-600 font-medium">
                              ${assignment.monthlyAmount}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Selected Assignment Info */}
          {!isMultiSelect && selectedAssignment && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Assignment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900">Sponsor</h4>
                  <p className="text-sm text-gray-600">
                    {selectedAssignment.sponsor.firstName} {selectedAssignment.sponsor.lastName}
                  </p>
                  {selectedAssignment.sponsor.organization && (
                    <p className="text-sm text-gray-500">{selectedAssignment.sponsor.organization}</p>
                  )}
                  <Badge variant="outline" className="mt-1">
                    {selectedAssignment.sponsor.sponsorType}
                  </Badge>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900">Student</h4>
                  <p className="text-sm text-gray-600">
                    {selectedAssignment.student.firstName} {selectedAssignment.student.lastName}
                  </p>
                  <p className="text-sm text-gray-500">ID: {selectedAssignment.student.studentId}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900">Financial Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Monthly Amount:</span>
                      <span className="font-medium">${selectedAssignment.monthlyAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Paid:</span>
                      <span className="font-medium text-green-600">${selectedAssignment.totalPaid}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge className={getStatusColor(selectedAssignment.status)}>
                        {selectedAssignment.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5" />
                Payment Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Use the search bar to find assignments by sponsor name, student name, ID, or organization.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Enable multi-select mode to record payments for multiple assignments at once.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Payment amounts are automatically added to the total paid amount for each assignment.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Reference numbers help track payments and should be included when available.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Receipt URLs can be added for digital payment confirmations.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 