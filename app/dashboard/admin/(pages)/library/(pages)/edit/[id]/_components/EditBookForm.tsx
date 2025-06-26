"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateLibrarySchema } from "@/app/validationSchema/librarySchema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, BookOpen, Loader2 } from "lucide-react";
import Link from "next/link";
import Loading from "@/app/loading";

type FormData = {
  title: string;
  author: string;
  isbn: string;
  quantity: number;
  category: string;
};

const bookCategories = [
  "Textbook",
  "Reference",
  "Fiction",
  "Non-Fiction",
  "Science",
  "Mathematics",
  "Literature",
  "History",
  "Geography",
  "Biology",
  "Chemistry",
  "Physics",
  "Computer Science",
  "Art",
  "Music",
  "Sports",
  "General",
];

interface EditBookFormProps {
  id: string;
}

export default function EditBookForm({ id }: EditBookFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(updateLibrarySchema),
  });

  // Fetch book data
  const { data: book, isLoading: isFetching, error } = useQuery({
    queryKey: ["library-book", id],
    queryFn: () => axios.get(`${API}/admin/library/${id}`).then((res) => res.data),
    enabled: !!id,
  });

  // Set form values when book data is loaded
  useEffect(() => {
    if (book) {
      reset({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        quantity: book.quantity,
        category: book.category || "",
      });
    }
  }, [book, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      axios.patch(`${API}/admin/library/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["library-books"] });
      queryClient.invalidateQueries({ queryKey: ["library-book", id] });
      toast.success("Book updated successfully!");
      router.push("/dashboard/admin/library");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to update book");
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await mutation.mutateAsync(data);
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="my-4 space-y-6 sm:p-6 lg:p-2">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Error Loading Book</h1>
          <p className="text-gray-600 mt-2">Failed to load book information</p>
          <Link href="/dashboard/admin/library">
            <Button className="mt-4">Back to Library</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="my-4 space-y-6 sm:p-6 lg:p-2">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/library">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Library
          </Button>
        </Link>
        <h1 className="font-bold text-2xl">Edit Book</h1>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Edit Book Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Book Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter book title"
                  {...register("title")}
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && (
                  <p className="text-sm text-red-500">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="author">Author *</Label>
                <Input
                  id="author"
                  placeholder="Enter author name"
                  {...register("author")}
                  className={errors.author ? "border-red-500" : ""}
                />
                {errors.author && (
                  <p className="text-sm text-red-500">{errors.author.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="isbn">ISBN *</Label>
                <Input
                  id="isbn"
                  placeholder="Enter ISBN number"
                  {...register("isbn")}
                  className={errors.isbn ? "border-red-500" : ""}
                />
                {errors.isbn && (
                  <p className="text-sm text-red-500">{errors.isbn.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  placeholder="Number of copies"
                  {...register("quantity", { valueAsNumber: true })}
                  className={errors.quantity ? "border-red-500" : ""}
                />
                {errors.quantity && (
                  <p className="text-sm text-red-500">{errors.quantity.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                onValueChange={(value) => setValue("category", value)}
                defaultValue={watch("category")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {bookCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating Book...
                  </>
                ) : (
                  "Update Book"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/admin/library")}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 