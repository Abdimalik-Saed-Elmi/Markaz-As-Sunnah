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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import axios from "axios";
import { API } from "@/lib/config";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  isRequired: z.boolean().default(true),
});

type CategoryFormProps = {
  category?: {
    id: string;
    name: string;
    description?: string;
    isRequired: boolean;
  };
};

export default function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!category;

  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || "",
      description: category?.description || "",
      isRequired: category?.isRequired ?? true,
    },
  });

  const onSubmit = async (values: z.infer<typeof categorySchema>) => {
    setIsSubmitting(true);
    try {
      if (isEditing) {
        await axios.put(`${API}/admin/finance/category/${category.id}`, values);
        toast.success("Fee category updated successfully");
      } else {
        await axios.post(`${API}/admin/finance/category`, values);
        toast.success("Fee category created successfully");
      }
      queryClient.invalidateQueries({ queryKey: ["fee-categories"] });
      router.push("/dashboard/admin/finance/category");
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
          href="/dashboard/admin/finance/category"
          className="flex items-center text-indigo-600 hover:text-indigo-800 transition-colors mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to fee categories
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditing ? "Edit Fee Category" : "Add New Fee Category"}
        </h1>
        <p className="text-gray-500 mt-1">
          {isEditing 
            ? "Update the details of this fee category" 
            : "Create a new category for organizing student fees"}
        </p>
      </div>

      <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
        <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Tuition, Transportation, Computer Lab"
                        {...field}
                        className="focus:ring-2 focus:ring-indigo-500"
                      />
                    </FormControl>
                    <FormDescription>
                      The name should be unique and descriptive
                    </FormDescription>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe what this fee category is for..."
                        {...field}
                        className="focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
                      />
                    </FormControl>
                    <FormDescription>
                      Optional explanation about the fee category
                    </FormDescription>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isRequired"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Required Fee</FormLabel>
                      <FormDescription>
                        Marks this category as a mandatory fee that all students must pay
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="mr-4 border-gray-300"
                  onClick={() => router.push("/dashboard/admin/finance/category")}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isEditing ? "Update Category" : "Create Category"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}