"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  DollarSign, 
  Users, 
  Calendar, 
  FileText, 
  CreditCard, 
  Receipt,
  User,
  Building,
  Mail,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  RefreshCw
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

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
      phone?: string;
      address?: string;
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
      address?: string;
    };
  };
}

export default function SponsorPaymentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const paymentId = params.id as string;

  const { data: paymentData, isLoading, error } = useQuery({
    queryKey: ["sponsor-payment", paymentId],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/sponsor/payments/${paymentId}`);
      return response.data;
    },
    enabled: !!paymentId,
  });

  const payment: SponsorPayment = paymentData?.data;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "PENDING":
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case "FAILED":
      case "CANCELLED":
        return <XCircle className="w-5 h-5 text-red-600" />;
      case "REFUNDED":
        return <RefreshCw className="w-5 h-5 text-blue-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
      case "CANCELLED":
        return "bg-gray-100 text-gray-800";
      case "REFUNDED":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "CASH":
        return <DollarSign className="w-4 h-4" />;
      case "BANK_TRANSFER":
      case "CREDIT_CARD":
      case "DEBIT_CARD":
        return <CreditCard className="w-4 h-4" />;
      case "CHECK":
        return <FileText className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  if (isLoading) {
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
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
    );
  }

  if (error || !payment) {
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
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Payment not found</h3>
            <p className="text-gray-600 mb-4">
              The payment you're looking for doesn't exist or has been removed.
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
            <h1 className="text-3xl font-bold text-gray-900">Payment Details</h1>
            <p className="text-gray-600 mt-1">Reference: {payment.referenceNumber || payment.id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/admin/finance/sponsor-payments/${payment.id}/edit`}>
            <Button variant="outline">
              <FileText className="w-4 h-4 mr-2" />
              Edit Payment
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Payment Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Amount</span>
              <span className="text-2xl font-bold text-green-600">
                ${payment.amount.toLocaleString()}
              </span>
            </div>
            
            <Separator />
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Status</span>
                <div className="flex items-center gap-2 mt-1">
                  {getStatusIcon(payment.status)}
                  <Badge className={getStatusColor(payment.status)}>
                    {payment.status}
                  </Badge>
                </div>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Payment Method</span>
                <div className="flex items-center gap-2 mt-1">
                  {getPaymentMethodIcon(payment.paymentMethod)}
                  <span className="text-sm">{payment.paymentMethod.replace("_", " ")}</span>
                </div>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Payment Date</span>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">
                    {format(new Date(payment.paymentDate), "MMM dd, yyyy")}
                  </span>
                </div>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Processed By</span>
                <div className="flex items-center gap-2 mt-1">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{payment.processedBy || "System"}</span>
                </div>
              </div>
            </div>

            {payment.referenceNumber && (
              <>
                <Separator />
                <div>
                  <span className="text-sm font-medium text-gray-500">Reference Number</span>
                  <div className="mt-1">
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                      {payment.referenceNumber}
                    </span>
                  </div>
                </div>
              </>
            )}

            {payment.description && (
              <>
                <Separator />
                <div>
                  <span className="text-sm font-medium text-gray-500">Description</span>
                  <p className="text-sm mt-1 text-gray-700">{payment.description}</p>
                </div>
              </>
            )}

            {payment.receiptUrl && (
              <>
                <Separator />
                <div>
                  <span className="text-sm font-medium text-gray-500">Receipt</span>
                  <div className="mt-1">
                    <a 
                      href={payment.receiptUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <Receipt className="w-4 h-4" />
                      View Receipt
                    </a>
                  </div>
                </div>
              </>
            )}

            <Separator />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Created</span>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span>{format(new Date(payment.createdAt), "MMM dd, yyyy HH:mm")}</span>
                </div>
              </div>
              <div>
                <span className="text-gray-500">Updated</span>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span>{format(new Date(payment.updatedAt), "MMM dd, yyyy HH:mm")}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sponsor Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Sponsor Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="text-sm font-medium text-gray-500">Name</span>
              <p className="text-lg font-medium">
                {payment.sponsorStudent.sponsor.firstName} {payment.sponsorStudent.sponsor.lastName}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Type</span>
                <Badge variant="outline" className="mt-1">
                  {payment.sponsorStudent.sponsor.sponsorType}
                </Badge>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Organization</span>
                <p className="text-sm mt-1">
                  {payment.sponsorStudent.sponsor.organization || "Individual"}
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{payment.sponsorStudent.sponsor.email}</span>
              </div>
              {payment.sponsorStudent.sponsor.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{payment.sponsorStudent.sponsor.phone}</span>
                </div>
              )}
              {payment.sponsorStudent.sponsor.address && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{payment.sponsorStudent.sponsor.address}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Student Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Student Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="text-sm font-medium text-gray-500">Name</span>
              <p className="text-lg font-medium">
                {payment.sponsorStudent.student.firstName} {payment.sponsorStudent.student.lastName}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Student ID</span>
                <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded mt-1">
                  {payment.sponsorStudent.student.studentId}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Assignment Status</span>
                <Badge className={getStatusColor(payment.sponsorStudent.status)}>
                  {payment.sponsorStudent.status}
                </Badge>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              {payment.sponsorStudent.student.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{payment.sponsorStudent.student.email}</span>
                </div>
              )}
              {payment.sponsorStudent.student.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{payment.sponsorStudent.student.phone}</span>
                </div>
              )}
              {payment.sponsorStudent.student.address && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{payment.sponsorStudent.student.address}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Financial Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              Financial Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Monthly Amount</span>
                <p className="text-lg font-medium text-blue-600">
                  ${payment.sponsorStudent.monthlyAmount.toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Total Paid</span>
                <p className="text-lg font-medium text-green-600">
                  ${payment.sponsorStudent.totalPaid.toLocaleString()}
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Assignment Start</span>
                <span className="text-sm">
                  {format(new Date(payment.sponsorStudent.startDate), "MMM dd, yyyy")}
                </span>
              </div>
              {payment.sponsorStudent.endDate && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Assignment End</span>
                  <span className="text-sm">
                    {format(new Date(payment.sponsorStudent.endDate), "MMM dd, yyyy")}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Payment Progress</span>
                <span className="text-sm font-medium">
                  {Math.round((payment.sponsorStudent.totalPaid / payment.sponsorStudent.monthlyAmount) * 100)}%
                </span>
              </div>
            </div>

            <Separator />

            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">This Payment</span>
                <span className="font-medium text-green-600">
                  +${payment.amount.toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 