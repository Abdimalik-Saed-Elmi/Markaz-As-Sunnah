"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import axios from "axios";
import { API } from "@/lib/config";
import { format } from "date-fns";
import { toast } from "sonner";

import Loading from "@/app/loading";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  User, 
  Calendar, 
  Receipt, 
  Tag, 
  Clock, 
  BookText, 
  CreditCard, 
  FileText,
  Edit,
  ArrowLeft
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import Link from "next/link";

type FeeDetailProps = {
  id: string;
};

export default function FeeDetail({ id }: FeeDetailProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Fetch fee details
  const { data: fee, isLoading, error } = useQuery({
    queryKey: ["fee", id],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/finance/fee/${id}`);
      return response.data;
    },
  });

  // Status update mutation
  const statusMutation = useMutation({
    mutationFn: async (status: "PAID" | "UNPAID" | "PARTIAL") => {
      const response = await axios.patch(`${API}/admin/finance/fee/${id}`, { status });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Fee status updated successfully");
      queryClient.invalidateQueries({ queryKey: ["fee", id] });
      queryClient.invalidateQueries({ queryKey: ["fees"] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to update status");
    },
  });

  // Delete fee mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await axios.delete(`${API}/admin/finance/fee/${id}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Fee deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["fees"] });
      router.push("/dashboard/admin/finance/fee");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to delete fee");
    },
  });

  // Update status handler
  const updateStatus = (status: "PAID" | "UNPAID" | "PARTIAL") => {
    statusMutation.mutate(status);
  };

  // Delete handler
  const handleDelete = () => {
    deleteMutation.mutate();
  };

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <XCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-4 text-lg font-semibold">Failed to load fee details</h2>
            <p className="mt-2 text-gray-500">There was an error loading the fee information.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push("/dashboard/admin/finance/fee")}
            >
              Back to Fees
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!fee) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-amber-500" />
            <h2 className="mt-4 text-lg font-semibold">Fee Not Found</h2>
            <p className="mt-2 text-gray-500">The requested fee could not be found.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push("/dashboard/admin/finance/fee")}
            >
              Back to Fees
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Status-related styles and elements
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle2 className="mr-1 h-3 w-3" /> Paid
          </Badge>
        );
      case "PARTIAL":
        return (
          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
            <AlertCircle className="mr-1 h-3 w-3" /> Partially Paid
          </Badge>
        );
      default:
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
            <XCircle className="mr-1 h-3 w-3" /> Unpaid
          </Badge>
        );
    }
  };

  const dueDate = new Date(fee.dueDate);
  const now = new Date();
  const isOverdue = dueDate < now && fee.status === "UNPAID";

  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <Button 
        variant="ghost" 
        className="mb-6 hover:bg-transparent hover:text-blue-600"
        onClick={() => router.push("/dashboard/admin/finance/fee")}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Fees
      </Button>
      
      <div className="md:grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card className="mb-6">
            <CardHeader className="flex flex-row justify-between items-center">
              <div>
                <CardTitle className="text-2xl">Fee Details</CardTitle>
                <CardDescription>
                  Complete information about this fee
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(fee.status)}
                {isOverdue && (
                  <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                    <AlertCircle className="mr-1 h-3 w-3" /> Overdue
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Student</h3>
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-2 text-gray-400" />
                      <p className="font-medium">{fee.student.firstName} {fee.student.lastName}</p>
                    </div>
                    <p className="text-sm text-gray-500 ml-6">ID: {fee.student.studentId}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Fee Category</h3>
                    <div className="flex items-center">
                      <Tag className="h-4 w-4 mr-2 text-gray-400" />
                      <p>{fee.category.name}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Academic Period</h3>
                    <div className="flex items-center">
                      <BookText className="h-4 w-4 mr-2 text-gray-400" />
                      <p>{fee.academicPeriod.name}</p>
                    </div>
                  </div>

                  {fee.term && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">Term</h3>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                        <p>{fee.term}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Amount</h3>
                    <div className="flex items-center">
                      <CreditCard className="h-4 w-4 mr-2 text-gray-400" />
                      <p className="font-medium">
                        {new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: "USD",
                        }).format(fee.amount)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Due Date</h3>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-gray-400" />
                      <p className={isOverdue ? "text-red-600 font-medium" : ""}>
                        {format(new Date(fee.dueDate), "MMMM d, yyyy")}
                      </p>
                    </div>
                  </div>

                  {fee.installments && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">Payment Plan</h3>
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-2 text-gray-400" />
                        <p>
                          {fee.installments === "FULL" && "Full Payment"}
                          {fee.installments === "INSTALLMENT_1" && "First Installment"}
                          {fee.installments === "INSTALLMENT_2" && "Second Installment"}
                          {fee.installments === "INSTALLMENT_3" && "Third Installment"}
                        </p>
                      </div>
                    </div>
                  )}

                  {fee.paidDate && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">Payment Date</h3>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-green-500" />
                        <p>{format(new Date(fee.paidDate), "MMMM d, yyyy")}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {fee.description && (
                <div className="pt-4">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{fee.description}</p>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-3 border-t pt-6">
              <Link href={`/dashboard/admin/finance/fee/edit/${fee.id}`} className="w-full sm:w-auto">
                <Button variant="outline" className="w-full">
                  <Edit className="mr-2 h-4 w-4" /> Edit Fee
                </Button>
              </Link>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full sm:w-auto">Delete Fee</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete this fee record. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      disabled={deleteMutation.isPending}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {deleteMutation.isPending ? "Deleting..." : "Delete"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>Payment records for this fee</CardDescription>
            </CardHeader>
            <CardContent>
              {fee.status === "PAID" || fee.status === "PARTIAL" ? (
                <div className="space-y-4">
                  <div className="flex items-start p-4 rounded-md bg-gray-50">
                    <div className="mr-4">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium">
                        {fee.status === "PAID" ? "Full Payment" : "Partial Payment"}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {fee.paidDate
                          ? format(new Date(fee.paidDate), "MMMM d, yyyy")
                          : "Date not recorded"}
                      </p>
                      {fee.paymentMethod && (
                        <p className="text-sm text-gray-500 mt-1">
                          Method: {fee.paymentMethod}
                        </p>
                      )}
                      {fee.receiptNumber && (
                        <p className="text-sm text-gray-500 mt-1">
                          Receipt: #{fee.receiptNumber}
                        </p>
                      )}
                    </div>
                    <div className="ml-auto">
                      <p className="text-lg font-medium">
                        {new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: "USD",
                        }).format(fee.amount)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center p-6">
                  <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                    <Receipt className="h-12 w-12" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">No payments yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    This fee has not been paid yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
              <CardDescription>Change the payment status of this fee</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={fee.status === "PAID" || statusMutation.isPending}
                onClick={() => updateStatus("PAID")}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Mark as Paid
              </Button>
              
              <Button
                className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                disabled={fee.status === "PARTIAL" || statusMutation.isPending}
                onClick={() => updateStatus("PARTIAL")}
              >
                <AlertCircle className="mr-2 h-4 w-4" />
                Mark as Partially Paid
              </Button>
              
              <Button
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                disabled={fee.status === "UNPAID" || statusMutation.isPending}
                onClick={() => updateStatus("UNPAID")}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Mark as Unpaid
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fee Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Created On</p>
                <p>{format(new Date(fee.createdAt), "MMM d, yyyy, h:mm a")}</p>
              </div>
              
              <Separator />
              
              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p>{format(new Date(fee.updatedAt), "MMM d, yyyy, h:mm a")}</p>
              </div>
              
              <Separator />
              
              <div>
                <p className="text-sm text-gray-500">Fee ID</p>
                <p className="font-mono text-sm">{fee.id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
