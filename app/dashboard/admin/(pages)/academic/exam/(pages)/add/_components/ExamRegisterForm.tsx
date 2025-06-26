// app/dashboard/admin/academic/exam/components/ExamRegisterForm.tsx
"use client";
import { z } from "zod";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormItem, FormLabel, FormMessage, FormField } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { API } from "@/lib/config";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash, Check, ArrowLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { createExamSchema } from "@/app/validationSchema/exam/examSchema";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import ClassroomSelect from "./ClassroomSelect";
import ExamTypeSelect from "./ExamTypeSelect";
import { toast } from "react-hot-toast";
import AcademicPeriodIdSelect from "@/app/dashboard/admin/(pages)/class/(pages)/classroom/(pages)/add/_components/AcademicPeriod";

type FormValues = {
  name: string;
  description?: string;
  examTypeId: string;
  startDate: string;
  endDate?: string;
  status: "DRAFT" | "PUBLISHED" | "COMPLETED";
  classrooms: string | string[];
  maxScore: number;
  passingScore: number;
  academicYear: string;
  academicPeriodId: string;
};

const ExamRegisterForm = ({ exam }: { exam?: any }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(createExamSchema),
    defaultValues: {
      name: exam?.name || "",
      description: exam?.description || "",
      examTypeId: exam?.examTypeId || "",
      startDate: exam?.startDate ? new Date(exam.startDate).toISOString() : new Date().toISOString(),
      endDate: exam?.endDate ? new Date(exam.endDate).toISOString() : undefined,
      status: exam?.status || "DRAFT",
      classrooms: exam?.classrooms || "all",
      maxScore: exam?.maxScore || 100,
      passingScore: exam?.passingScore || 40,
      academicYear: exam?.academicYear || "",
      academicPeriodId: exam?.academicPeriodId || "",
    }
  });

  console.log('form', form.getValues())

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      const response = exam
        ? await axios.patch(`${API}/admin/academic/exam/${exam.id}`, values)
        : await axios.post(`${API}/admin/academic/exam`, values);

      queryClient.invalidateQueries({ queryKey: ["exams"] });
      toast.success(exam ? "Exam updated successfully" : "Exam created successfully");
      router.push("/dashboard/admin/academic/exam");
    } catch (error: any) {
      toast.error(error.response?.data?.error || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="gap-2 text-indigo-600 hover:bg-indigo-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Exams
      </Button>

      <Card className="border-0 shadow-xl">
        <CardHeader className="bg-indigo-50 rounded-t-xl">
          <CardTitle className="text-3xl font-bold text-indigo-800">
            {exam ? 'Edit Exam' : 'Create New Exam'}
          </CardTitle>
          <CardDescription className="text-indigo-600">
            {exam ? 'Update exam details' : 'Configure a new exam with bulk settings'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Information Section */}
              <div className="space-y-4">
                <FormField
                  name="name"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exam Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Final Term Exams 2024" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> 
                <FormField
                  name="academicYear"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Academic Year</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="2023-2024"
                          type="text"
                          title="Please enter academic year in format YYYY-YYYY"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                    name="academicPeriodId"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <AcademicPeriodIdSelect control={form.control} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
</div>
                <FormField
                  name="description"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Exam overview and instructions..."
                          className="min-h-[100px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    name="examTypeId"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <ExamTypeSelect control={form.control} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                 

                  <FormField
                    name="status"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            {["DRAFT", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "PUBLISHED", "ARCHIVED"].map((status) => (
                              <SelectItem key={status} value={status}>
                                {status.toLowerCase().replace(/_/g, ' ')}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Start Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(new Date(field.value), "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value ? new Date(field.value) : undefined}
                              onSelect={(date) => field.onChange(date?.toISOString())}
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
                    name="endDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>End Date (Optional)</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(new Date(field.value), "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value ? new Date(field.value) : undefined}
                              onSelect={(date) => field.onChange(date?.toISOString())}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Classroom Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Classroom Selection</h3>
                <FormField
                  name="classrooms"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <ClassroomSelect control={form.control} />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Scoring Parameters */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Scoring Parameters</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    name="maxScore"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Maximum Score</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            onChange={(e: any) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="passingScore"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Passing Score</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            onChange={(e: any) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  These parameters will apply to all subjects in selected classrooms
                </p>
              </div>

              <Button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : exam ? (
                  "Update Exam"
                ) : (
                  "Create Exam"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExamRegisterForm;