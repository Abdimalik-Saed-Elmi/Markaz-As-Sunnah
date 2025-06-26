"use client";
import { z } from "zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  FormField,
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { CalendarIcon, ArrowLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";
import { API } from "@/lib/config";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Define the validation schema for academic period form
const academicPeriodSchema = z.object({
  name: z.string().min(1, "Name is required"),
  academicYear: z.string().min(1, "Academic Year is required"),
  term: z.string().min(1, "Term is required"),
  startDate: z.date().optional().nullable(),
  endDate: z.date().optional().nullable(),
  status: z.string().default("active"),
});

// Define the form input type based on the schema
type FormValues = z.infer<typeof academicPeriodSchema>;

const PeriodRegisterForm = ({ period }: { period?: any }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(academicPeriodSchema),
    defaultValues: {
      name: period?.name || "",
      academicYear: period?.academicYear || "",
      term: period?.term || "",
      startDate: period?.startDate ? new Date(period.startDate) : null,
      endDate: period?.endDate ? new Date(period.endDate) : null,
      status: period?.status || "active",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);

    try {
      const response = period
        ? await axios.patch(`${API}/admin/academic/period/${period.id}`, values)
        : await axios.post(`${API}/admin/academic/period`, values);

      queryClient.invalidateQueries({ queryKey: ["academic-periods"] });
      toast.success(period ? "Successfully updated academic period" : "Successfully created academic period");
      router.push("/dashboard/admin/academic/period");
    } catch (error: any) {
      console.log("error occurred", error);
      toast.error(error.response?.data?.error || "An error occurred while processing your request");
    } finally {
      setLoading(false);
    }
  };

  const isUpdate = !!period;

  return (
    <>
      <div className="mb-8 max-w-4xl mx-auto flex justify-between items-center">
        <button
          onClick={() => router.back()}
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <ArrowLeft className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300 ease-out" />
          <span className="font-semibold">Back to periods</span>
        </button>
      </div>

      <Card className="max-w-4xl mx-auto my-8 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
        <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
        <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
              <CalendarIcon className="h-7 w-7 text-white" />
            </div>
            <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
              {period ? 'Edit Academic Period' : 'Create New Academic Period'}
            </CardTitle>
          </div>
          <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
            {period ? 'Update the details for this academic period' : 'Add a new academic period to your school system'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-10 px-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-7">
                <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                      <CalendarIcon className="h-6 w-6 text-indigo-600" />
                    </div>
                    Academic Period Details
                  </h3>

                  <div className="grid gap-6 sm:grid-cols-1">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                            Name
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="e.g., 2023-2024 First Term"
                              className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                            />
                          </FormControl>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 mt-6">
                    <FormField
                      control={form.control}
                      name="academicYear"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                            Academic Year
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="e.g., 2023-2024"
                              className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                            />
                          </FormControl>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="term"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                            Term
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="e.g., Term 1, Semester 2"
                              className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                            />
                          </FormControl>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 mt-6">
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                            Start Date
                          </FormLabel>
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
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                            End Date
                          </FormLabel>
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
                                initialFocus
                                disabled={(date) => {
                                  // Disable dates before start date if start date is selected
                                  const startDate = form.getValues("startDate");
                                  if (!startDate) return false;
                                  return date < startDate;
                                }}
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 mt-6">
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                            Status
                          </FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg">
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="upcoming">Upcoming</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="archived">Archived</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 rounded-xl text-lg font-semibold shadow-md hover:shadow-lg transition-all duration-300"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {isUpdate ? "Updating..." : "Creating..."}
                  </>
                ) : isUpdate ? (
                  "Update Academic Period"
                ) : (
                  "Create Academic Period"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Toaster />
    </>
  );
};

export default PeriodRegisterForm;