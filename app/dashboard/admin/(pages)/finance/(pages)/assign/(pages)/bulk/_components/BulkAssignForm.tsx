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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import axios from "axios";
import { API } from "@/lib/config";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { Loader2, ArrowLeft, Users, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

const bulkAssignFeeSchema = z.object({
  studentIds: z.array(z.string()).min(1, "At least one student is required"),
  amount: z.coerce.number().min(0, "Amount must be a positive number").max(1000000, "Amount too large"),
  feeType: z.enum(["TUITION", "SCHOLARSHIP", "DISCOUNT", "SPECIAL_FEE"]).default("TUITION"),
  description: z.string().optional(),
  effectiveFrom: z.date(),
  effectiveTo: z.date().optional().nullable(),
  academicPeriodId: z.string().min(1, "Academic period is required"),
});

export default function BulkAssignForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [studentSearch, setStudentSearch] = useState("");

  // Fetch students and academic periods
  const { data: students } = useQuery({
    queryKey: ["students"],
    queryFn: () => axios.get(`${API}/admin/student`).then((res) => res.data),
  });

  const { data: academicPeriods } = useQuery({
    queryKey: ["academic-periods"],
    queryFn: () => axios.get(`${API}/admin/academic/periods`).then((res) => res.data),
  });

  const form = useForm<z.infer<typeof bulkAssignFeeSchema>>({
    resolver: zodResolver(bulkAssignFeeSchema),
    defaultValues: {
      studentIds: [],
      amount: 0,
      feeType: "TUITION",
      description: "",
      effectiveFrom: new Date(),
      effectiveTo: null,
      academicPeriodId: "",
    },
  });

  const selectedFeeType = form.watch("feeType");
  const selectedStudents = form.watch("studentIds");

  // Filter students based on search
  const filteredStudents = useMemo(() => {
    if (!students) return [];
    if (!studentSearch.trim()) return students;
    
    const searchTerm = studentSearch.toLowerCase();
    return students.filter((student: any) => 
      student.firstName?.toLowerCase().includes(searchTerm) ||
      student.lastName?.toLowerCase().includes(searchTerm) ||
      student.studentId?.toLowerCase().includes(searchTerm)
    );
  }, [students, studentSearch]);

  const onSubmit = async (values: z.infer<typeof bulkAssignFeeSchema>) => {
    setIsSubmitting(true);
    try {
      // Transform dates to ISO strings for the API
      const payload = {
        ...values,
        effectiveFrom: values.effectiveFrom.toISOString(),
        effectiveTo: values.effectiveTo ? values.effectiveTo.toISOString() : undefined,
      };
      
      const response = await axios.post(`${API}/admin/finance/assign/bulk`, payload);
      setResults(response.data);
      toast.success(`Successfully assigned fees to ${response.data.data.successful.length} students`);
      queryClient.invalidateQueries({ queryKey: ["assign-fee"] });
    } catch (error: any) {
      let message = "Something went wrong";
      
      if (error.response?.data?.error) {
        // Handle validation errors array
        if (Array.isArray(error.response.data.error)) {
          message = error.response.data.error.map((err: any) => err.message).join(', ');
        } else {
          message = error.response.data.error;
        }
      }
      
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === students?.length) {
      form.setValue("studentIds", []);
    } else {
      form.setValue("studentIds", students?.map((s: any) => s.id) || []);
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

  if (results) {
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
          <h1 className="text-2xl font-bold text-gray-800">Bulk Assignment Results</h1>
          <p className="text-gray-500 mt-1">Review the results of your bulk fee assignment</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              Assignment Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{results.data.summary.total}</div>
                <div className="text-sm text-gray-500">Total Students</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{results.data.summary.successful}</div>
                <div className="text-sm text-gray-500">Successful</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{results.data.summary.failed}</div>
                <div className="text-sm text-gray-500">Failed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">${results.data.summary.amount}</div>
                <div className="text-sm text-gray-500">Amount</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {results.data.successful.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center text-green-600">
                <CheckCircle className="mr-2 h-5 w-5" />
                Successful Assignments ({results.data.successful.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {results.data.successful.map((assignment: any) => (
                  <div key={assignment.id} className="flex items-center justify-between p-2 bg-green-50 rounded">
                    <span>{assignment.student.firstName} {assignment.student.lastName}</span>
                    <Badge className="bg-green-100 text-green-800">${assignment.amount}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {results.data.failed.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center text-red-600">
                <XCircle className="mr-2 h-5 w-5" />
                Failed Assignments ({results.data.failed.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {results.data.failed.map((failure: any, index: number) => (
                  <div key={index} className="p-2 bg-red-50 rounded">
                    <div className="font-medium">{failure.studentName}</div>
                    <div className="text-sm text-red-600">{failure.error}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-center space-x-4">
          <Button
            onClick={() => setResults(null)}
            variant="outline"
          >
            Assign More Fees
          </Button>
          <Button
            onClick={() => router.push("/dashboard/admin/finance/assign")}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            Back to Assignments
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto py-10 px-4 md:px-6">
      <div className="mb-6">
        <Link 
          href="/dashboard/admin/finance/assign"
          className="flex items-center text-indigo-600 hover:text-indigo-800 transition-colors mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to fee assignments
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">Bulk Fee Assignment</h1>
        <p className="text-gray-500 mt-1">Assign fees to multiple students at once</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Selection */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Select Students</span>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={handleSelectAll}
                >
                  {selectedStudents.length === students?.length ? 'Deselect All' : 'Select All'}
                </Button>
              </CardTitle>
              <CardDescription>
                Choose students to assign fees to ({selectedStudents.length} selected)
              </CardDescription>
            </CardHeader>
            <CardContent className="max-h-96 overflow-y-auto">
              <div className="space-y-3">
                <Input
                  placeholder="Search students by name or ID..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="mb-4"
                />
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student: any) => (
                    <div key={student.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={student.id}
                        checked={selectedStudents.includes(student.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            form.setValue("studentIds", [...selectedStudents, student.id]);
                          } else {
                            form.setValue("studentIds", selectedStudents.filter(id => id !== student.id));
                          }
                        }}
                      />
                      <label htmlFor={student.id} className="flex-1 cursor-pointer">
                        <div className="font-medium">{student.firstName} {student.lastName}</div>
                        {student.studentId && (
                          <div className="text-xs text-gray-500">ID: {student.studentId}</div>
                        )}
                      </label>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-4">
                    {studentSearch ? "No students found" : "No students available"}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Fee Details</CardTitle>
              <CardDescription>Configure the fee assignment details</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                              <SelectTrigger>
                                <SelectValue placeholder="Select fee type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="TUITION">
                                  <Badge className="bg-blue-100 text-blue-800">Tuition</Badge>
                                </SelectItem>
                                <SelectItem value="SCHOLARSHIP">
                                  <Badge className="bg-green-100 text-green-800">Scholarship</Badge>
                                </SelectItem>
                                <SelectItem value="DISCOUNT">
                                  <Badge className="bg-yellow-100 text-yellow-800">Discount</Badge>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormDescription>
                            {getFeeTypeDescription(selectedFeeType)}
                          </FormDescription>
                          <FormMessage />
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
                            />
                          </FormControl>
                          <FormDescription>
                            Total: ${(field.value * selectedStudents.length).toLocaleString()}
                          </FormDescription>
                          <FormMessage />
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
                            <SelectTrigger>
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
                        <FormMessage />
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
                            placeholder="Enter a description for this bulk assignment..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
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
                                selected={field.value || undefined}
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
                      name="effectiveTo"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Effective To (Optional)</FormLabel>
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
                                selected={field.value || undefined}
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
                  </div>

                  <div className="flex justify-end pt-4 space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/admin/finance/assign")}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting || selectedStudents.length === 0}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Assign to {selectedStudents.length} Students
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
