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
import { KeyRound, Loader2, Mail, User as UserIcon, ArrowLeft, Shield, Sparkles } from "lucide-react";
import { User } from "@prisma/client";
import { useQueryClient } from "@tanstack/react-query";
import ParentIdSelect from "./ParentId";
import { createUserSchema } from "@/app/validationSchema/userSchema";

const UserRegisterForm = ({ user }: { user?: User }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const queryClient = useQueryClient();

  const isUpdate = !!user;

  type FormRole = "admin" | "teacher" | "student" | "financier" | "parent" | "sponsor";
  const form = useForm<z.infer<typeof createUserSchema>>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      parentId: user?.parentId || "",
      email: user?.email || "",
      role: (user?.role === "branchAdmin" ? "admin" : (user?.role as FormRole | undefined)) || "parent",
      password: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof createUserSchema>) => {
    if (!values.password || values.password.trim() === "") {
      toast.error("Password is required!");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...values,
        password: password || values.password,
      };

      const response = isUpdate
        ? await axios.patch(`${API}/admin/parent/user/${user?.id}`, payload)
        : await axios.post(`${API}/admin/parent/user`, payload);

      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success(
        isUpdate ? "User updated successfully" : "User registered successfully"
      );
      router.push("/dashboard/admin//parent/user");
    } catch (error: any) {
      toast.error(
        error.response?.data?.error ||
        "An error occurred while processing your request"
      );
    } finally {
      setLoading(false);
    }
  };

  const generatePassword = () => {
    const newPassword = Math.random().toString(36).slice(-8);
    setPassword(newPassword);
    form.setValue("password", newPassword);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <button
          onClick={() => router.back()}
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <ArrowLeft className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300 ease-out" />
          <span className="font-semibold">Back to parent Users</span>
        </button>

        <Card className="bg-white/80 backdrop-blur-md shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
          <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
          <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
            <div className="flex items-center mb-3">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
                <UserIcon className="h-7 w-7 text-white" />
              </div>
              <div>
                <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
                  {isUpdate ? 'Update parent Account' : 'Register New parent User'}
                </CardTitle>
                <CardDescription className="text-gray-600 mt-2 text-lg">
                  {isUpdate
                    ? "Modify parent user details and access settings"
                    : "Create a new parent account with login credentials"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pb-10 px-10">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="space-y-7">
                  <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                      <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                        <UserIcon className="h-6 w-6 text-indigo-600" />
                      </div>
                      parent Information
                    </h3>

                    <div className="grid gap-8 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="parentId"
                        render={() => (
                          <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                            <ParentIdSelect control={form.control} />
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                            <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                              Email Address
                            </FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                                <Input
                                  {...field}
                                  type="email"
                                  placeholder="parent@example.com"
                                  className="pl-10 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                      <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                        <Shield className="h-6 w-6 text-indigo-600" />
                      </div>
                      Login Credentials
                    </h3>
                    <p className="text-sm text-gray-500 mb-5 ml-11">
                      {isUpdate ? 'Set a new password for this parent user' : 'Create a secure password or generate a random one'}
                    </p>

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">
                            Password
                          </FormLabel>
                          <div className="flex space-x-3">
                            <FormControl className="flex-1">
                              <div className="relative">
                                <KeyRound className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                                <Input
                                  {...field}
                                  type="text"
                                  placeholder="Enter secure password"
                                  className="pl-10 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                                  value={password}
                                  onChange={(e) => {
                                    setPassword(e.target.value);
                                    field.onChange(e.target.value);
                                  }}
                                />
                              </div>
                            </FormControl>
                            <Button
                              type="button"
                              onClick={generatePassword}
                              className="bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 h-12 flex items-center gap-2"
                            >
                              <Sparkles className="h-5 w-5" />
                              Generate Password
                            </Button>
                          </div>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />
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
                        {isUpdate ? "Updating User..." : "Creating User..."}
                      </>
                    ) : isUpdate ? (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Update parent User
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Create parent User
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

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
    </div>
  );
};

export default UserRegisterForm;
