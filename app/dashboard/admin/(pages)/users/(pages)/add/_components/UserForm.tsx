"use client";
import { optional, z } from "zod";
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
import { User } from "@prisma/client";
import { useQueryClient } from "@tanstack/react-query";
import EmployeesIdSelect from "./EmployeeId";

// Validation schema
const userSchema = z.object({
  employeeId: z.string(),
  email: z.string().email("Invalid email address"),
  role: z.enum(["employee", "admin", "finance_manager", "superAdmin"]),
  password: z.string().min(6, "Password must be at least 6 characters").or(z.literal("")).optional(),
});

const UserRegisterForm = ({ user }: { user?: User }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState(""); 
  const queryClient = useQueryClient();

  const isUpdate = !!user;

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      employeeId: user?.employeeId || "",
      email: user?.email || "",
      role: user?.role || "employee",
      password: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof userSchema>) => {
    if (!values.password || values.password.trim() === "") {
      toast.error("Password is required!");
      return;
    }
  
    setLoading(true);
    try {
      const payload = {
        ...values,
        password: password || values.password, // ✅ Ensure password is included
      };
  
      const response = isUpdate
        ? await axios.patch(`${API}/admin/users/${user?.id}`, payload)
        : await axios.post(`${API}/admin/users`, payload);
  
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(
        isUpdate ? "User updated successfully" : "User registered successfully"
      );
      router.push("/dashboard/admin/users");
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
    <>
      <div className="mb-2 max-w-4xl mx-auto">
        <button
          onClick={() => router.back()}
          className="group inline-flex items-center border border-indigo-300 px-4 py-2 rounded-lg text-indigo-500 hover:bg-indigo-50 transition-all duration-200 ease-in-out"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            className="h-6 w-6 transform group-hover:-translate-x-1 transition-transform duration-200"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M7 16l-4-4m0 0l4-4m-4 4h18"
            />
          </svg>
          <span className="ml-2 font-bold text-lg">Back</span>
        </button>
      </div>

      <Card className="max-w-4xl mx-auto my-10 p-6 shadow-xl rounded-xl bg-gradient-to-br from-white to-gray-50 hover:shadow-2xl transition-all duration-300">
        <CardHeader className="mb-8">
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
            {isUpdate ? "Update a User" : "Register New User"}
          </CardTitle>
          <CardDescription className="text-md text-gray-600 mt-2">
            {isUpdate
              ? "Modify user details and role settings."
              : "Register a new user with role and default password settings."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Employee ID Select */}
                <FormField
                  control={form.control}
                  name="employeeId"
                  render={() => <EmployeesIdSelect control={form.control} />}
                />

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="transform hover:scale-[1.01] transition-transform">
                      <FormLabel className="text-gray-700 font-medium">
                        Email
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Enter user's email"
                          className="border-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-rose-500" />
                    </FormItem>
                  )}
                />

                {/* Role */}
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem className="transform hover:scale-[1.01] transition-transform">
                      <FormLabel className="text-gray-700 font-medium">
                        Role
                      </FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="w-full p-2 border-2 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                        >
                          <option value="superAdmin">Super Admin</option>
                          <option value="admin">Admin</option>
                          <option value="finance_manager">
                            Finance Manager
                          </option>
                          <option value="employee">Employee</option>
                        </select>
                      </FormControl>
                      <FormMessage className="text-rose-500" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Password */}
              {/* <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="transform hover:scale-[1.01] transition-transform">
                    <FormLabel className="text-gray-700 font-medium">Password</FormLabel>
                    <div className="flex items-center space-x-3">
                      <FormControl className="flex-1">
                        <Input
                          type="text"
                          placeholder="Password"
                          {...field}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            field.onChange(e.target.value);
                          }}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        onClick={generatePassword}
                        className="bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700"
                      >
                        Generate Password
                      </Button>
                    </div>
                    <FormMessage className="text-rose-500" />
                  </FormItem>
                )}
              /> */}

<FormField
  control={form.control}
  name="password"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Password</FormLabel>
      <FormControl>
        <Input
          type="text"
          placeholder="Enter password"
          {...field}
          value={field.value || password} // ✅ Ensure the value is set correctly
          onChange={(e) => {
            setPassword(e.target.value); // ✅ Update local state
            field.onChange(e.target.value); // ✅ Sync with react-hook-form
          }}
        />
      </FormControl>
      <Button
        type="button"
        onClick={generatePassword}
        className="bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700"
      >
        Generate Password
      </Button>
    </FormItem>
  )}
/>

              {/* Submit Button */}
              <div className="flex justify-end mt-8">
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white flex items-center"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      {isUpdate ? "Updating User..." : "Registering User..."}
                    </>
                  ) : isUpdate ? (
                    "Update User"
                  ) : (
                    "Register User"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Toaster position="top-center" />
    </>
  );
};

export default UserRegisterForm;

// Submit Button Component
export const SubmitButtonWithContent = React.forwardRef(
  (
    { loading, isUpdate }: { loading: boolean; isUpdate: boolean },
    ref: React.Ref<HTMLButtonElement>
  ) => {
    if (loading) {
      return (
        <Button ref={ref} className="space-x-2 gap-x-1 bg-gray-400" disabled>
          {isUpdate ? "Updating" : "Registering"} User
          <Loader2 className="animate-spin h-5 w-5 text-white mx-2" />
        </Button>
      );
    }

    return (
      <Button
        ref={ref}
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white"
      >
        {isUpdate ? "Update User" : "Register User"}
      </Button>
    );
  }
);
