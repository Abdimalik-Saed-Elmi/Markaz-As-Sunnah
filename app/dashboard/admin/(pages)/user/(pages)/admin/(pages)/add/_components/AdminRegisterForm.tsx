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
import axios from "axios";
import { API } from "@/lib/config";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Admin } from "@prisma/client";
import { useQueryClient } from "@tanstack/react-query";
import { adminSchema, adminEditFormSchema } from "@/app/validationSchema/adminSchema";
import { INSTITUTION_SLUGS, type InstitutionSlug } from "@/lib/institutions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Role options in create/edit UI. GLOBAL_SUPER_ADMIN is seed-only and not shown. */
const ADMIN_ROLES = [
  { value: "admin", label: "Admin" },
  { value: "BRANCH_ADMIN", label: "Institution Admin" },
  { value: "hr", label: "HR" },
] as const;

type UserForForm = {
  role?: string;
  institution?: string;
  branchId?: string;
  institutionSlug?: InstitutionSlug;
};

const AdminRegisterForm = ({
  admin,
  user,
}: {
  admin?: Admin;
  user?: UserForForm;
}) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const isEdit = !!admin;
  const form = useForm<z.infer<typeof adminSchema>>({
    resolver: zodResolver(isEdit ? adminEditFormSchema : adminSchema),
    defaultValues: {
      name: admin?.name ?? "",
      phone: admin?.phone ?? "",
      email: admin?.email ?? "",
      password: "",
      role: (user?.role as "admin" | "GLOBAL_SUPER_ADMIN" | "BRANCH_ADMIN" | "hr") ?? "admin",
      institutionSlug: user?.institutionSlug ?? undefined,
    },
  });

  const selectedRole = form.watch("role");
  const showInstitution = selectedRole === "BRANCH_ADMIN";

  const onSubmit = async (values: z.infer<typeof adminSchema>) => {
    setLoading(true);
    try {
      const payload = admin
        ? {
            name: values.name,
            phone: values.phone,
            email: values.email,
            password: values.password?.trim() ? values.password : undefined,
            role: values.role ?? "admin",
            institutionSlug: values.institutionSlug ?? undefined,
          }
        : {
            ...values,
            role: values.role ?? "admin",
            institutionSlug: values.institutionSlug ?? undefined,
          };
      if (admin) {
        await axios.patch(`${API}/admin/users/admin/${admin.id}`, payload);
      } else {
        await axios.post(`${API}/admin/users/admin`, payload);
      }
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success(admin ? "Successfully updated admin" : "Successfully registered admin");
      router.push("/dashboard/admin/user/admin");
    } catch (error: unknown) {
      const msg =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { error?: string } } }).response?.data?.error
          : undefined;
      toast.error(msg ?? "An error occurred while processing your request");
    } finally {
      setLoading(false);
    }
  };

  const isUpdate = !!admin;

  return (
    <>
      <div className="mb-8 max-w-4xl mx-auto">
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
        <span className="font-semibold">Back to Admins</span>
      </button>
      </div>

      <Card className="max-w-4xl mx-auto my-8 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
      <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
      <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
        <div className="flex items-center mb-3">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
          {admin ? 'Edit Admin Profile' : 'Create New Admin'}
        </CardTitle>
        </div>
        <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
        {admin ? 'Update the details for this administrator account' : 'Add a new administrator to your management system'}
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            Personal Information
            </h3>

            <div className="grid gap-8 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
              <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Full Name</FormLabel>
                <FormControl>
                <Input
                  {...field}
                  placeholder="Enter admin name"
                  className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
              <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Phone Number</FormLabel>
                <FormControl>
                <Input
                  {...field}
                  placeholder="Enter phone number"
                  className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
              )}
            />
            </div>

            <div className="mt-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
              <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Email Address</FormLabel>
                <FormControl>
                <Input
                  {...field}
                  placeholder="admin@example.com"
                  className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                  type="email"
                />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
              )}
            />
            </div>

            <div className="mt-6">
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Role</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-12 text-lg">
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ADMIN_ROLES.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />
            </div>
            {showInstitution && (
              <div className="mt-6">
                <FormField
                  control={form.control}
                  name="institutionSlug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">
                        Institution {showInstitution ? "(required for Institution Admin)" : ""}
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value ?? ""}
                        required={showInstitution}
                      >
                        <FormControl>
                          <SelectTrigger className="h-12 text-lg">
                            <SelectValue placeholder="Select institution" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {INSTITUTION_SLUGS.map((slug) => (
                            <SelectItem key={slug} value={slug}>
                              {slug === "al-mehrah" ? "Al-Mehrah" : slug === "markaz-as-sunnah" ? "Markaz As-Sunnah" : "Al-Ixsaan"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-red-500" />
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
            <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg mr-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            Login Credentials
            </h3>
            <p className="text-sm text-gray-500 mb-5 ml-11">
            {admin ? 'Leave blank to keep current password' : 'Create a strong, secure password for administrator access'}
            </p>

            <div className="grid gap-6 sm:grid-cols-1">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
              <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Password</FormLabel>
                <FormControl>
                <Input
                  {...field}
                  type="password"
                  placeholder={admin ? "••••••••" : "Enter secure password"}
                  className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                />
                </FormControl>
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
              {isUpdate ? "Updating Admin..." : "Creating Admin..."}
            </>
            ) : isUpdate ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Update Admin
            </>
            ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Admin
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

export default AdminRegisterForm;

// Submit Button Component
export const SubmitButtonWithContent = React.forwardRef(
  (
    { loading, isUpdate }: { loading: boolean; isUpdate: boolean },
    ref: React.Ref<HTMLButtonElement>
  ) => {
    if (loading) {
      return (
        <Button  className="space-x-2 gap-x-1 bg-gray-400" disabled>
          {isUpdate ? "Updating" : "Registering"} Admin
          <Loader2 className="animate-spin h-5 w-5 text-white mx-2" />
        </Button>
      );
    }

    return (
      <Button  type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
        {isUpdate ? "Update Admin" : "Register Admin"}
      </Button>
    );
  }
);
