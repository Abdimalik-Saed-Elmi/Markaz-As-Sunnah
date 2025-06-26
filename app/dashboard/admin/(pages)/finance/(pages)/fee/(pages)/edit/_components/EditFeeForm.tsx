"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import Loading from "@/app/loading";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

// Form schema validation
const formSchema = z.object({
  categoryId: z.string({
    required_error: "Please select a fee category",
  }),
  academicPeriodId: z.string({
    required_error: "Please select an academic period",
  }),
  amount: z.coerce.number({
    required_error: "Amount is required",
    invalid_type_error: "Amount must be a number",
  }).positive({
    message: "Amount must be positive",
  }),
  dueDate: z.date({
    required_error: "Please select a due date",
  }),
  term: z.string().optional(),
  installments: z.enum(["FULL", "INSTALLMENT_1", "INSTALLMENT_2", "INSTALLMENT_3"], {
    required_error: "Please select an installment option",
  }),
  description: z.string().optional(),
});

type EditFeeFormProps = {
  id: string;
};

export default function EditFeeForm({ id }: EditFeeFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  // Fetch fee details
  const { data: fee, isLoading: isLoadingFee } = useQuery({
    queryKey: ["fee", id],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/finance/fee/${id}`);
      return response.data;
    },
  });

  // Form definition
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      categoryId: "",
      academicPeriodId: "",
      amount: undefined,
      dueDate: undefined,
      term: "",
      installments: "FULL",
      description: "",
    },
  });

  // Set form values when fee data is loaded
  useEffect(() => {
    if (fee) {
      form.reset({
        categoryId: fee.categoryId,
        academicPeriodId: fee.academicPeriodId,
        amount: fee.amount,
        dueDate: new Date(fee.dueDate),
        term: fee.term || "",
        installments: fee.installments || "FULL",
        description: fee.description || "",
      });
    }
  }, [fee, form]);

  // Fetch fee categories
  const { data: categories, isLoading: isLoadingCategories } = useQuery({
    queryKey: ["fee-categories"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/finance/category`);
      return response.data;
    },
  });

  // Fetch academic periods
  const { data: academicPeriods, isLoading: isLoadingPeriods } = useQuery({
    queryKey: ["academic-periods"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/academic/period`);
      return response.data;
    },
  });

  // Create mutation to update the form
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      setIsLoading(true);
      
      // Format the date to ISO string for the API
      const payload = {
        ...values,
        dueDate: values.dueDate.toISOString(),
      };
      
      const response = await axios.put(`${API}/admin/finance/fee/${id}`, payload);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Fee updated successfully");
      queryClient.invalidateQueries({ queryKey: ["fees"] });
      queryClient.invalidateQueries({ queryKey: ["fee", id] });
      router.push("/dashboard/admin/finance/fee");
    },
    onError: (error: any) => {
      console.error("Error updating fee:", error);
      toast.error(error.response?.data?.error || "Failed to update fee");
    },
    onSettled: () => {
      setIsLoading(false);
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

  // Form submission handler
  const onSubmit = (values: z.infer<typeof formSchema>) => {
    mutation.mutate(values);
  };

  // Update status handler
  const updateStatus = (status: "PAID" | "UNPAID" | "PARTIAL") => {
    statusMutation.mutate(status);
  };

  // Loading state handling
  if (isLoadingFee || isLoadingCategories || isLoadingPeriods) {
    return <Loading />;
  }

  if (!fee) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6">
        <div className="text-red-500">Fee not found</div>
      </div>
    );
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case "PARTIAL":
        return "bg-amber-100 text-amber-800 hover:bg-amber-100";
      default:
        return "bg-red-100 text-red-800 hover:bg-red-100";
    }
  };

  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Edit Fee</h1>
        <div className="flex items-center gap-2">
          <p className="text-gray-500">Fee for {fee.student.firstName} {fee.student.lastName}</p>
          <Badge className={getStatusBadgeClass(fee.status)}>
            {fee.status}
          </Badge>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Fee Information</CardTitle>
            <CardDescription>Update the details for this fee</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="mb-2 font-medium">Student</h3>
                    <p className="text-gray-600">
                      {fee.student.firstName} {fee.student.lastName} ({fee.student.studentId})
                    </p>
                  </div>

                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fee Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((category: any) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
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
                    name="academicPeriodId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic Period</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select an academic period" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {academicPeriods?.map((period: any) => (
                              <SelectItem key={period.id} value={period.id}>
                                {period.name}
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
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              className="pl-8"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Due Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date("1900-01-01")
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="term"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Term (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Term 1" {...field} />
                        </FormControl>
                        <FormDescription>
                          Specify the term this fee applies to
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="installments"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Plan</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a payment plan" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="FULL">Full Payment</SelectItem>
                            <SelectItem value="INSTALLMENT_1">First Installment</SelectItem>
                            <SelectItem value="INSTALLMENT_2">Second Installment</SelectItem>
                            <SelectItem value="INSTALLMENT_3">Third Installment</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Add any additional details about this fee..."
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-between gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/admin/finance/fee")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="w-full md:w-80">
          <Card>
            <CardHeader>
              <CardTitle>Payment Status</CardTitle>
              <CardDescription>Update the payment status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={fee.status === "PAID" || statusMutation.isPending}
                onClick={() => updateStatus("PAID")}
              >
                Mark as Paid
              </Button>
              <Button
                className="w-full bg-amber-500 hover:bg-amber-600"
                disabled={fee.status === "PARTIAL" || statusMutation.isPending}
                onClick={() => updateStatus("PARTIAL")}
              >
                Mark as Partially Paid
              </Button>
              <Button
                className="w-full bg-red-600 hover:bg-red-700"
                disabled={fee.status === "UNPAID" || statusMutation.isPending}
                onClick={() => updateStatus("UNPAID")}
              >
                Mark as Unpaid
              </Button>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Fee Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p>{format(new Date(fee.createdAt), "MMM d, yyyy, h:mm a")}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p>{format(new Date(fee.updatedAt), "MMM d, yyyy, h:mm a")}</p>
              </div>
              {fee.paidDate && (
                <div>
                  <p className="text-sm text-gray-500">Paid On</p>
                  <p>{format(new Date(fee.paidDate), "MMM d, yyyy")}</p>
                </div>
              )}
              {fee.receiptNumber && (
                <div>
                  <p className="text-sm text-gray-500">Receipt Number</p>
                  <p>{fee.receiptNumber}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
