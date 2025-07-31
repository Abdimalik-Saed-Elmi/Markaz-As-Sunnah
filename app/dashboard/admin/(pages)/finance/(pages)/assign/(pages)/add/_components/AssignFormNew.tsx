"use client";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import axios from "axios";
import { API } from "@/lib/config";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { Loader2, ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import StudentIdSelect from "./StudentId";

const assignFeeSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  amount: z.coerce.number().min(0, "Amount must be a positive number").max(1000000, "Amount too large"),
  feeType: z.enum(["TUITION", "SCHOLARSHIP", "DISCOUNT", "SPECIAL_FEE"]).default("TUITION"),
  description: z.string().optional(),
  effectiveFrom: z.date(),
  effectiveTo: z.date().optional().nullable(),
  isActive: z.boolean().default(true),
  academicPeriodId: z.string().min(1, "Academic period is required"),
}).refine(
  (data) => {
    if (data.effectiveTo) {
      return data.effectiveTo > data.effectiveFrom;
    }
    return true;
  },
  {
    message: "Effective to date must be after effective from date",
    path: ["effectiveTo"],
  }
);

type AssignFormProps = {
  feeAssignment?: {
    id: string;
    studentId: string;
    amount: number;
    feeType: "TUITION" | "SCHOLARSHIP" | "DISCOUNT" | "SPECIAL_FEE";
    description?: string;
    effectiveFrom: Date;
    effectiveTo?: Date | null;
    isActive: boolean;
    academicPeriodId: string;
  };
};

export default function AssignForm({ feeAssignment }: AssignFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!feeAssignment;

  // Fetch academic periods
  const { data: academicPeriods } = useQuery({
    queryKey: ["academic-periods"],
    queryFn: () => axios.get(`${API}/admin/academic/periods`).then((res) => res.data),
  });

  const form = useForm<z.infer<typeof assignFeeSchema>>({
    resolver: zodResolver(assignFeeSchema),
    defaultValues: {
      studentId: feeAssignment?.studentId || "",
      amount: feeAssignment?.amount || 0,
      feeType: feeAssignment?.feeType || "TUITION",
      description: feeAssignment?.description || "",
      effectiveFrom: feeAssignment?.effectiveFrom || new Date(),
      effectiveTo: feeAssignment?.effectiveTo || null,
      isActive: feeAssignment?.isActive ?? true,
      academicPeriodId: feeAssignment?.academicPeriodId || "",
    },
  });

  const selectedFeeType = form.watch("feeType");

  const onSubmit = async (values: z.infer<typeof assignFeeSchema>) => {
    setIsSubmitting(true);
    try {
      if (isEditing) {
        await axios.patch(`${API}/admin/finance/assign/${feeAssignment.id}`, values);
        toast.success("Fee assignment updated successfully");
      } else {
        const response = await axios.post(`${API}/admin/finance/assign`, values);
        toast.success("Fee assigned to student successfully");
      }
      queryClient.invalidateQueries({ queryKey: ["assign-fee"] });
      router.push("/dashboard/admin/finance/assign");
    } catch (error: any) {
      const message = error.response?.data?.error || "Something went wrong";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFeeTypeDescription = (feeType: string) => {
    switch (feeType) {
      case 'TUITION':
        return 'Regular tuition fees charged to students';
      case 'SCHOLARSHIP':
        return 'Scholarship amounts that reduce the student\'s total fee';
      case 'DISCOUNT':
        return 'Discounts applied (sibling discount, early payment, etc.)';
      default:
        return '';
    }
  };

  return (
    <div className="container max-w-4xl mx-auto py-10 px-4 md:px-6">
      <div className="mb-6">
        <Link 
          href="/dashboard/admin/finance/assign"
          className="flex items-center text-indigo-600 hover:text-indigo-800 transition-colors mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to fee assignments
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditing ? "Edit Fee Assignment" : "Assign New Fee"}
        </h1>
        <p className="text-gray-500 mt-1">
          {isEditing 
            ? "Update the fee assignment details" 
            : "Assign fees, scholarships, or discounts to students"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
            <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <CardContent className="pt-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="studentId"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Student</FormLabel>
                          <FormControl>
                            <StudentIdSelect control={form.control} />
                          </FormControl>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="feeType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fee Type</FormLabel>
                          <FormControl>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <SelectTrigger className="focus:ring-2 focus:ring-indigo-500">
                                <SelectValue placeholder="Select fee type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="TUITION">
                                  <div className="flex items-center space-x-2">
                                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">Tuition</Badge>
                                  </div>
                                </SelectItem>
                                <SelectItem value="SCHOLARSHIP">
                                  <div className="flex items-center space-x-2">
                                    <Badge className="bg-green-100 text-green-800 border-green-200">Scholarship</Badge>
                                  </div>
                                </SelectItem>
                                <SelectItem value="DISCOUNT">
                                  <div className="flex items-center space-x-2">
                                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Discount</Badge>
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormDescription>
                            {getFeeTypeDescription(selectedFeeType)}
                          </FormDescription>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount ($)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              {...field}
                              className="focus:ring-2 focus:ring-indigo-500"
                            />
                          </FormControl>
                          <FormDescription>
                            {selectedFeeType === 'SCHOLARSHIP' || selectedFeeType === 'DISCOUNT' 
                              ? 'Amount to reduce from tuition'
                              : 'Amount to charge'
                            }
                          </FormDescription>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="academicPeriodId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic Period</FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <SelectTrigger className="focus:ring-2 focus:ring-indigo-500">
                              <SelectValue placeholder="Select academic period" />
                            </SelectTrigger>
                            <SelectContent>
                              {academicPeriods?.map((period: any) => (
                                <SelectItem key={period.id} value={period.id}>
                                  {period.academicYear} - {period.term}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter a description for this fee assignment..."
                            className="focus:ring-2 focus:ring-indigo-500"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Provide additional details about this fee assignment
                        </FormDescription>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="effectiveFrom"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Effective From</FormLabel>
                          <DatePicker
                            date={{ from: field.value }}
                            setDate={(date) => {
                              if (typeof date === 'object' && date !== null && 'from' in date) {
                                field.onChange(date.from || new Date());
                              } else {
                                field.onChange(new Date());
                              }
                            }}
                          />
                          <FormDescription>
                            When the fee becomes applicable
                          </FormDescription>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="effectiveTo"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Effective To (Optional)</FormLabel>
                          <DatePicker
                            date={{ from: field.value || undefined }}
                            setDate={(date) => {
                              if (typeof date === 'object' && date !== null && 'from' in date) {
                                field.onChange(date.from || null);
                              } else {
                                field.onChange(null);
                              }
                            }}
                          />
                          <FormDescription>
                            When the fee is no longer applicable
                          </FormDescription>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end pt-4 space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="border-gray-300"
                      onClick={() => router.push("/dashboard/admin/finance/assign")}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isEditing ? "Update Assignment" : "Assign Fee"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Info Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-sm">
                <Info className="mr-2 h-4 w-4" />
                Fee Types Guide
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-3">
              <div>
                <Badge className="bg-blue-100 text-blue-800 border-blue-200 mb-1">Tuition</Badge>
                <p className="text-gray-600">Regular fees charged to students. Only one active tuition per period.</p>
              </div>
              <div>
                <Badge className="bg-green-100 text-green-800 border-green-200 mb-1">Scholarship</Badge>
                <p className="text-gray-600">Merit-based awards that reduce the total fee amount.</p>
              </div>
              <div>
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 mb-1">Discount</Badge>
                <p className="text-gray-600">Reductions like sibling discounts or early payment benefits.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/dashboard/admin/finance/assign/bulk">
                <Button variant="outline" size="sm" className="w-full">
                  Bulk Assignment
                </Button>
              </Link>
              <Link href="/dashboard/admin/finance/overview">
                <Button variant="outline" size="sm" className="w-full">
                  View Overview
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
