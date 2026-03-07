"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createBorrowedBookSchema } from "@/app/validationSchema/librarySchema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, BookOpen, Loader2, Calendar, User } from "lucide-react";
import Link from "next/link";

type FormData = {
  libraryId: string;
  studentId: string;
  borrowedAt: string;
  dueDate: string;
};

interface BorrowBookFormProps { }

export default function BorrowBookForm({ }: BorrowBookFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const selectedBookId = searchParams.get("bookId");

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(createBorrowedBookSchema),
    defaultValues: {
      borrowedAt: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 14 days from now
    },
  });

  // Fetch available books
  const { data: books, isLoading: booksLoading } = useQuery({
    queryKey: ["library-books"],
    queryFn: () => axios.get(`${API}/admin/library`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  // Fetch students
  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ["students"],
    queryFn: () => axios.get(`${API}/admin/student`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  // Set selected book if provided in URL
  useEffect(() => {
    if (selectedBookId) {
      setValue("libraryId", selectedBookId);
    }
  }, [selectedBookId, setValue]);

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      axios.post(`${API}/admin/library/borrow`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["borrowed-books"] });
      queryClient.invalidateQueries({ queryKey: ["library-books"] });
      toast.success("Book borrowed successfully!");
      router.push("/dashboard/admin/library");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to borrow book");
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

  // Filter books that have available copies
  const availableBooks = books?.filter((book: any) => book.availableQuantity > 0) || [];

  if (booksLoading || studentsLoading) {
    return (
      <div className="my-4 space-y-6 sm:p-6 lg:p-2">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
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
        <h1 className="font-bold text-2xl">Borrow Book</h1>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Borrow Book
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="libraryId">Select Book *</Label>
              <Select
                onValueChange={(value) => setValue("libraryId", value)}
                defaultValue={watch("libraryId")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a book to borrow" />
                </SelectTrigger>
                <SelectContent>
                  {availableBooks.map((book: any) => (
                    <SelectItem key={book.id} value={book.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{book.title}</span>
                        <span className="text-sm text-gray-500">
                          by {book.author} - {book.availableQuantity} available
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.libraryId && (
                <p className="text-sm text-red-500">{errors.libraryId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentId">Select Student *</Label>
              <Select
                onValueChange={(value) => setValue("studentId", value)}
                defaultValue={watch("studentId")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent>
                  {students?.map((student: any) => (
                    <SelectItem key={student.id} value={student.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {student.firstName} {student.lastName}
                        </span>
                        <span className="text-sm text-gray-500">
                          {student.studentId} - {student.email}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.studentId && (
                <p className="text-sm text-red-500">{errors.studentId.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="borrowedAt">Borrow Date *</Label>
                <Input
                  id="borrowedAt"
                  type="date"
                  {...register("borrowedAt")}
                  className={errors.borrowedAt ? "border-red-500" : ""}
                />
                {errors.borrowedAt && (
                  <p className="text-sm text-red-500">{errors.borrowedAt.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input
                  id="dueDate"
                  type="date"
                  {...register("dueDate")}
                  className={errors.dueDate ? "border-red-500" : ""}
                />
                {errors.dueDate && (
                  <p className="text-sm text-red-500">{errors.dueDate.message}</p>
                )}
              </div>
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
                    Borrowing Book...
                  </>
                ) : (
                  "Borrow Book"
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