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
import { DatePicker } from "@/components/ui/date-picker"; // Assuming you have this component
import axios from "axios";
import { API } from "@/lib/config";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import StudentIdSelect from "./StudentId";

const assignFeeSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  amount: z.coerce.number().min(0, "Amount must be a positive number"),
  term: z.string().min(1, "Term is required"),
  effectiveFrom: z.date(),
  effectiveTo: z.date().optional().nullable(),
});

type AssignFormProps = {
  feeAssignment?: {
    id: string;
    studentId: string;
    amount: number;
    term: string;
    effectiveFrom: Date;
    effectiveTo?: Date | null;
  };
};

export default function AssignForm({ feeAssignment }: AssignFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!feeAssignment;

  const form = useForm<z.infer<typeof assignFeeSchema>>({
    resolver: zodResolver(assignFeeSchema),
    defaultValues: {
      studentId: feeAssignment?.studentId || "",
      amount: feeAssignment?.amount || 0,
      term: feeAssignment?.term || "",
      effectiveFrom: feeAssignment?.effectiveFrom || new Date(),
      effectiveTo: feeAssignment?.effectiveTo || null,
    },
  });

  const onSubmit = async (values: z.infer<typeof assignFeeSchema>) => {
    setIsSubmitting(true);
    try {
      if (isEditing) {
        await axios.patch(`${API}/admin/finance/assign/${feeAssignment.id}`, values);
        toast.success("Fee assignment updated successfully");
      } else {
        await axios.post(`${API}/admin/finance/assign`, values);
        toast.success("Fee assigned to student successfully");
      }
      queryClient.invalidateQueries({ queryKey: ["fee-assignments"] });
      router.push("/dashboard/admin/finance/assign");
    } catch (error: any) {
      const message = error.response?.data?.error || "Something went wrong";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container max-w-3xl mx-auto py-10 px-4 md:px-6">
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
            : "Assign fees to a student with specific terms"}
        </p>
      </div>

      <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
        <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="studentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student</FormLabel>
                    <FormControl>
                    < StudentIdSelect control={form.control} />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fee Amount</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        placeholder="0.00"
                        {...field}
                        className="focus:ring-2 focus:ring-indigo-500"
                      />
                    </FormControl>
                    <FormDescription>
                      The amount to charge the student
                    </FormDescription>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="term"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Term</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger className="focus:ring-2 focus:ring-indigo-500">
                          <SelectValue placeholder="Select a term" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Term 1">Term 1</SelectItem>
                          <SelectItem value="Term 2">Term 2</SelectItem>
                          <SelectItem value="Term 3">Term 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />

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
                     
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="mr-4 border-gray-300"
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
  );
}