"use client";

import React, { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, DollarSign, Users, Calendar, FileText, Info, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { sponsorPaymentUpdateSchema } from "@/app/validationSchema/sponsorPaymentSchema";
import type { z } from "zod";

type FormData = z.infer<typeof sponsorPaymentUpdateSchema>;

interface SponsorPayment {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber?: string;
  description?: string;
  status: string;
  receiptUrl?: string;
  processedBy?: string;
  createdAt: string;
  updatedAt: string;
  sponsorStudent: {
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
  };
}

export default function EditSponsorPaymentPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const paymentId = params.id as string;

  // Fetch existing payment data
  const { data: paymentData, isLoading: paymentLoading } = useQuery({
    queryKey: ["sponsor-payment", paymentId],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/sponsor/payments/${paymentId}`);
      return response.data;
    },
    enabled: !!paymentId,
  });

  const payment: SponsorPayment = paymentData?.data;

  const form = useForm<FormData>({
    resolver: zodResolver(sponsorPaymentUpdateSchema),
    defaultValues: {
      amount: 0,
      paymentDate: new Date().toISOString().split('T')[0],
      status: "COMPLETED",
    },
  });

  // Update form values when payment data is loaded
  React.useEffect(() => {
    if (payment) {
      form.reset({
        amount: payment.amount,
        paymentDate: payment.paymentDate.split('T')[0],
        paymentMethod: payment.paymentMethod as "CASH" | "BANK_TRANSFER" | "CHECK" | "CREDIT_CARD" | "DEBIT_CARD" | "MOBILE_MONEY" | "OTHER",
        referenceNumber: payment.referenceNumber || "",
        description: payment.description || "",
        status: payment.status as "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED" | "REFUNDED",
        receiptUrl: payment.receiptUrl || "",
      });
    }
  }, [payment, form]);

  // Update payment mutation
  const updatePaymentMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await axios.put(`${API}/admin/sponsor/payments/${paymentId}`, data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Payment updated successfully");
      queryClient.invalidateQueries({ queryKey: ["sponsor-payments"] });
      queryClient.invalidateQueries({ queryKey: ["sponsor-payments", paymentId] });
      queryClient.invalidateQueries({ queryKey: ["sponsor-assignments"] });
      router.push("/dashboard/admin/finance/sponsor-payments");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to update payment");
    },
  });

  // Delete payment mutation
  const deletePaymentMutation = useMutation({
    mutationFn: async () => {
      const response = await axios.delete(`${API}/admin/sponsor/payments/${paymentId}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Payment deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["sponsor-payments"] });
      queryClient.invalidateQueries({ queryKey: ["sponsor-assignments"] });
      router.push("/dashboard/admin/finance/sponsor-payments");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to delete payment");
    },
  });

  const onSubmit = (data: FormData) => {
    updatePaymentMutation.mutate(data);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this payment? This action cannot be undone.")) {
      deletePaymentMutation.mutate();
    }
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

  if (paymentLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" disabled>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-32"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                      <div className="h-10 bg-gray-200 rounded"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <div className="h-6 bg-gray-200 rounded w-32"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <div key={j} className="h-4 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/admin/finance/sponsor-payments">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Payments
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Payment not found</h3>
            <p className="text-gray-600 mb-4">
              The payment you're trying to edit doesn't exist or has been removed.
            </p>
            <Link href="/dashboard/admin/finance/sponsor-payments">
              <Button>Back to Payments</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/admin/finance/sponsor-payments">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Payments
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Payment</h1>
            <p className="text-gray-600 mt-1">
              Reference: {payment.referenceNumber || payment.id}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deletePaymentMutation.isPending}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {deletePaymentMutation.isPending ? "Deleting..." : "Delete Payment"}
          </Button>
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
                {/* Assignment Info (Read-only) */}
                <div className="space-y-2">
                  <Label>Sponsor-Student Assignment</Label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    <div className="font-medium">
                      {payment.sponsorStudent.sponsor.firstName} {payment.sponsorStudent.sponsor.lastName}
                      {payment.sponsorStudent.sponsor.organization && (
                        <span className="text-sm text-gray-500 ml-2">
                          ({payment.sponsorStudent.sponsor.organization})
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      → {payment.sponsorStudent.student.firstName} {payment.sponsorStudent.student.lastName} ({payment.sponsorStudent.student.studentId})
                    </div>
                    <div className="text-xs text-green-600 mt-1">
                      Monthly: ${payment.sponsorStudent.monthlyAmount} | Total Paid: ${payment.sponsorStudent.totalPaid}
                    </div>
                  </div>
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

                {/* Submit Buttons */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    disabled={updatePaymentMutation.isPending}
                    className="flex-1"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {updatePaymentMutation.isPending ? "Updating..." : "Update Payment"}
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
          {/* Current Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Current Payment Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900">Payment Amount</h4>
                <p className="text-2xl font-bold text-green-600">
                  ${payment.amount.toLocaleString()}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-500">Status</span>
                  <Badge className="mt-1">
                    {payment.status}
                  </Badge>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Method</span>
                  <p className="text-sm mt-1">{payment.paymentMethod.replace("_", " ")}</p>
                </div>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-500">Payment Date</span>
                <p className="text-sm mt-1">
                  {new Date(payment.paymentDate).toLocaleDateString()}
                </p>
              </div>

              {payment.referenceNumber && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Reference</span>
                  <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded mt-1">
                    {payment.referenceNumber}
                  </p>
                </div>
              )}

              {payment.description && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Description</span>
                  <p className="text-sm mt-1 text-gray-700">{payment.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Created</span>
                  <p className="mt-1">
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Updated</span>
                  <p className="mt-1">
                    {new Date(payment.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assignment Details */}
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
                  {payment.sponsorStudent.sponsor.firstName} {payment.sponsorStudent.sponsor.lastName}
                </p>
                {payment.sponsorStudent.sponsor.organization && (
                  <p className="text-sm text-gray-500">{payment.sponsorStudent.sponsor.organization}</p>
                )}
                <Badge variant="outline" className="mt-1">
                  {payment.sponsorStudent.sponsor.sponsorType}
                </Badge>
              </div>

              <div>
                <h4 className="font-medium text-gray-900">Student</h4>
                <p className="text-sm text-gray-600">
                  {payment.sponsorStudent.student.firstName} {payment.sponsorStudent.student.lastName}
                </p>
                <p className="text-sm text-gray-500">ID: {payment.sponsorStudent.student.studentId}</p>
              </div>

              <div>
                <h4 className="font-medium text-gray-900">Financial Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Monthly Amount:</span>
                    <span className="font-medium">${payment.sponsorStudent.monthlyAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Paid:</span>
                    <span className="font-medium text-green-600">${payment.sponsorStudent.totalPaid}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <Badge className={getStatusColor(payment.sponsorStudent.status)}>
                      {payment.sponsorStudent.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5" />
                Edit Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Changing the payment amount will automatically update the total paid amount for the assignment.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Only completed payments contribute to the total paid amount.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>Deleting a payment will remove it from the assignment's total paid amount.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <p>All changes are tracked with timestamps for audit purposes.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 