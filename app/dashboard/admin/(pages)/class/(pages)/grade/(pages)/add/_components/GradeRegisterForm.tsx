"use client";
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
import axios from "axios";
import { API } from "@/lib/config";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { Grade } from "@prisma/client";
import { useQueryClient } from "@tanstack/react-query";
import { createGradeSchema } from "@/app/validationSchema/gradeSchema";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { parseApiError } from "@/lib/parseApiError";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FormValues = {
  gradeName: string;
  unitId?: string | null;
};

const GradeRegisterForm = ({ grade }: { grade?: Grade & { unitId?: string | null } }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const { data: unitsData } = useQuery({
    queryKey: ["institution-units"],
    queryFn: async () => {
      const res = await fetch(`${API}/admin/units`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Failed to fetch units");
      return json.data as { id: string; name: string; unitType: string; order: number }[];
    },
  });
  const units = unitsData ?? [];

  const form = useForm<FormValues>({
    resolver: zodResolver(createGradeSchema),
    defaultValues: {
      gradeName: grade?.gradeName || "",
      unitId: grade?.unitId ?? null,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);

    try {
      const payload = { gradeName: values.gradeName, unitId: values.unitId || null };
      const response = grade 
        ? await axios.patch(`${API}/admin/class/grade/${grade.id}`, payload)
        : await axios.post(`${API}/admin/class/grade`, payload);
      
      queryClient.invalidateQueries({ queryKey: ["grade"] });
      router.refresh();
      toast.success(grade ? "Successfully updated branch" : "Successfully created branch");
      router.push("/dashboard/admin/class/grade");
    } catch (error: unknown) {
      toast.error(parseApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const isUpdate = !!grade;

  return (
    <>
      <div className="mb-8 max-w-4xl mx-auto flex justify-between items-center">
        <button
          onClick={() => router.back()}
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300 ease-out"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="font-semibold">Back to branches</span>
        </button>

        {!isUpdate && (
          <Link
            href="/dashboard/admin/class/grade/import"
            className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
          >
            <Upload className="h-5 w-5 transform group-hover:scale-110 transition-transform duration-300" />
            <span className="font-semibold">Import from Excel</span>
          </Link>
        )}
      </div>

      <Card className="max-w-4xl mx-auto my-8 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
        <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
        <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
              {grade ? 'Edit Branch' : 'Create New Branch'}
            </CardTitle>
          </div>
          <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
            {grade ? 'Update the details for this branch' : 'Add a new branch to your school system'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-10 px-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-7">
                <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    Branch Information
                  </h3>

                  <div className="grid gap-6">
                    <FormField
                      control={form.control}
                      name="gradeName"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Branch Name</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Enter branch name (e.g., 'Form I', 'Form 10')"
                              className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                            />
                          </FormControl>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="unitId"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Institution Unit</FormLabel>
                          <Select
                            onValueChange={(v) => field.onChange(v === "none" ? null : v)}
                            value={field.value === null || field.value === undefined ? "none" : field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="focus:ring-2 focus:ring-indigo-500 rounded-lg h-12 text-lg">
                                <SelectValue placeholder="Select unit (QURAAN / SCHOOL / UNIVERSITY)" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">None</SelectItem>
                              {units.map((u) => (
                                <SelectItem key={u.id} value={u.id}>
                                  {u.name} ({u.unitType})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-10">
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center px-8 py-6 rounded-xl text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-3" />
                      {isUpdate ? "Updating Branch..." : "Creating Branch..."}
                    </>
                  ) : isUpdate ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Update Branch
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Create Branch
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
            borderRadius: '10px',
            padding: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: 'white',
            },
            style: {
              border: '1px solid #10B981',
              padding: '16px',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: 'white',
            },
            style: {
              border: '1px solid #EF4444',
              padding: '16px',
            },
          },
        }}
      />
    </>
  );
};

export default GradeRegisterForm;
