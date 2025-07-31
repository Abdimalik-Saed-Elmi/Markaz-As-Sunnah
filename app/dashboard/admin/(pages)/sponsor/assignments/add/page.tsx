"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { sponsorshipAssignmentSchema } from "@/app/validationSchema/sponsorSchema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Save, Users, Calendar, DollarSign, User, Building2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function AssignStudentToSponsorPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof sponsorshipAssignmentSchema>>({
    resolver: zodResolver(sponsorshipAssignmentSchema),
    defaultValues: {
      sponsorId: "",
      studentId: "",
      sponsorshipType: "FULL_TUITION",
      monthlyAmount: 0,
      startDate: format(new Date(), "yyyy-MM-dd"),
      endDate: "",
      notes: "",
      paymentMethod: "",
      paymentFrequency: "MONTHLY",
      nextPaymentDate: "",
    },
  });

  // Fetch sponsors
  const { data: sponsorsData } = useQuery({
    queryKey: ["sponsors"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/sponsor?limit=100`);
      return response.data;
    },
  });

  // Fetch students
  const { data: studentsData } = useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/student?limit=100`);
      return response.data;
    },
  });

  const sponsors = sponsorsData?.data || [];
  const students = studentsData || [];
console.log('studentsData', studentsData)
  const createAssignmentMutation = useMutation({
    mutationFn: async (data: z.infer<typeof sponsorshipAssignmentSchema>) => {
      const response = await axios.post(`${API}/admin/sponsor/assign`, data);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success("Student assigned to sponsor successfully!");
      queryClient.invalidateQueries({ queryKey: ["sponsor-assignments"] });
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
      router.push("/dashboard/admin/sponsor/assignments");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to assign student to sponsor");
    },
  });

  const onSubmit = async (data: z.infer<typeof sponsorshipAssignmentSchema>) => {
    setIsLoading(true);
    try {
      await createAssignmentMutation.mutateAsync(data);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedSponsor = sponsors.find((s: any) => s.id === form.watch("sponsorId"));
  const selectedStudent = students.find((s: any) => s.id === form.watch("studentId"));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/sponsor/assignments">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Assignments
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assign Student to Sponsor</h1>
          <p className="text-gray-600 mt-2">Create a new sponsor-student relationship</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Assignment Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Sponsor and Student Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="sponsorId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sponsor *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a sponsor" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {sponsors.map((sponsor: any) => (
                                <SelectItem key={sponsor.id} value={sponsor.id}>
                                  {sponsor.firstName} {sponsor.lastName}
                                  {sponsor.organization && ` (${sponsor.organization})`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="studentId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Student *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a student" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {students.map((student: any) => (
                                <SelectItem key={student.id} value={student.id}>
                                  {student.firstName} {student.lastName} ({student.studentId})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Sponsorship Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="sponsorshipType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sponsorship Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select sponsorship type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="FULL_TUITION">Full Tuition</SelectItem>
                              <SelectItem value="PARTIAL_TUITION">Partial Tuition</SelectItem>
                              <SelectItem value="BOOKS_MATERIALS">Books & Materials</SelectItem>
                              <SelectItem value="TRANSPORTATION">Transportation</SelectItem>
                              <SelectItem value="MEALS">Meals</SelectItem>
                              <SelectItem value="FULL_SUPPORT">Full Support</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="monthlyAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Monthly Amount ($) *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date (Optional)</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Payment Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="paymentFrequency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Frequency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select payment frequency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="WEEKLY">Weekly</SelectItem>
                              <SelectItem value="MONTHLY">Monthly</SelectItem>
                              <SelectItem value="QUARTERLY">Quarterly</SelectItem>
                              <SelectItem value="SEMI_ANNUALLY">Semi-Annually</SelectItem>
                              <SelectItem value="ANNUALLY">Annually</SelectItem>
                              <SelectItem value="ONE_TIME">One Time</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Method</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Bank Transfer, Cash, Mobile Payment" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="nextPaymentDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Next Payment Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Enter additional notes about this sponsorship" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Submit Buttons */}
                  <div className="flex gap-4 pt-6">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      {isLoading ? "Creating..." : "Create Assignment"}
                    </Button>
                    <Link href="/dashboard/admin/sponsor/assignments">
                      <Button type="button" variant="outline">
                        Cancel
                      </Button>
                    </Link>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Selected Sponsor Info */}
          {selectedSponsor && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Selected Sponsor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="font-medium">
                    {selectedSponsor.firstName} {selectedSponsor.lastName}
                  </div>
                  <div className="text-sm text-gray-600">{selectedSponsor.email}</div>
                  {selectedSponsor.organization && (
                    <div className="text-sm text-gray-600">{selectedSponsor.organization}</div>
                  )}
                </div>
                <div className="text-sm">
                  <div><strong>Type:</strong> {selectedSponsor.sponsorType}</div>
                  <div><strong>Status:</strong> {selectedSponsor.status}</div>
                  {selectedSponsor.maxStudents && (
                    <div><strong>Max Students:</strong> {selectedSponsor.maxStudents}</div>
                  )}
                  {selectedSponsor.monthlyBudget && (
                    <div><strong>Monthly Budget:</strong> ${selectedSponsor.monthlyBudget}</div>
                  )}
                  <div><strong>Current Students:</strong> {selectedSponsor._count?.sponsorStudents || 0}</div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Selected Student Info */}
          {selectedStudent && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Selected Student
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="font-medium">
                    {selectedStudent.firstName} {selectedStudent.lastName}
                  </div>
                  <div className="text-sm text-gray-600">ID: {selectedStudent.studentId}</div>
                  {selectedStudent.email && (
                    <div className="text-sm text-gray-600">{selectedStudent.email}</div>
                  )}
                </div>
                <div className="text-sm">
                  <div><strong>Gender:</strong> {selectedStudent.gender}</div>
                  <div><strong>Admission Date:</strong> {format(new Date(selectedStudent.admissionDate), "MMM dd, yyyy")}</div>
                  <div><strong>Status:</strong> {selectedStudent.status || "Active"}</div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Sponsorship Types</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <div><strong>Full Tuition:</strong> Covers complete tuition fees</div>
                  <div><strong>Partial Tuition:</strong> Covers part of tuition fees</div>
                  <div><strong>Books & Materials:</strong> Covers educational materials</div>
                  <div><strong>Transportation:</strong> Covers travel costs</div>
                  <div><strong>Meals:</strong> Covers food expenses</div>
                  <div><strong>Full Support:</strong> Covers all expenses</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Payment Frequencies</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <div>• Weekly, Monthly, Quarterly</div>
                  <div>• Semi-Annually, Annually</div>
                  <div>• One Time payment</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 