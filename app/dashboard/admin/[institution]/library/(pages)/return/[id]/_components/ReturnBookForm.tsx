"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { returnBookSchema } from "@/app/validationSchema/librarySchema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle, Loader2, BookOpen, User, Calendar } from "lucide-react";
import Link from "next/link";
import Loading from "@/app/loading";
import { format } from "date-fns";

type FormData = {
  returnedAt: string;
};

interface ReturnBookFormProps {
  id: string;
}

export default function ReturnBookForm({ id }: ReturnBookFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(returnBookSchema),
    defaultValues: {
      returnedAt: new Date().toISOString().split("T")[0],
    },
  });

  // Fetch borrowed book data
  const { data: borrowedBook, isLoading: isFetching, error } = useQuery({
    queryKey: ["borrowed-book", id],
    queryFn: () => axios.get(`${API}/admin/library/borrow/${id}`).then((res) => res.data),
    enabled: !!id,
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      axios.patch(`${API}/admin/library/borrow/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["borrowed-books"] });
      queryClient.invalidateQueries({ queryKey: ["library-books"] });
      queryClient.invalidateQueries({ queryKey: ["borrowed-book", id] });
      toast.success("Book returned successfully!");
      router.push("/dashboard/admin/library/records");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to return book");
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
          <h1 className="text-xl font-semibold text-red-600">Error Loading Record</h1>
          <p className="text-gray-600 mt-2">Failed to load borrowing record</p>
          <Link href="/dashboard/admin/library/records">
            <Button className="mt-4">Back to Records</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!borrowedBook) {
    return (
      <div className="my-4 space-y-6 sm:p-6 lg:p-2">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Record Not Found</h1>
          <p className="text-gray-600 mt-2">The borrowing record was not found</p>
          <Link href="/dashboard/admin/library/records">
            <Button className="mt-4">Back to Records</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (borrowedBook.returnedAt) {
    return (
      <div className="my-4 space-y-6 sm:p-6 lg:p-2">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-green-600">Book Already Returned</h1>
          <p className="text-gray-600 mt-2">This book has already been returned</p>
          <Link href="/dashboard/admin/library/records">
            <Button className="mt-4">Back to Records</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOverdue = new Date(borrowedBook.dueDate) < new Date();

  return (
    <div className="my-4 space-y-6 sm:p-6 lg:p-2">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/library/records">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Records
          </Button>
        </Link>
        <h1 className="font-bold text-2xl">Return Book</h1>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Return Book
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Book Information */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Book Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-600">Title</Label>
                <p className="font-medium">{borrowedBook.book.title}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Author</Label>
                <p className="font-medium">{borrowedBook.book.author}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">ISBN</Label>
                <p className="font-mono text-sm">{borrowedBook.book.isbn}</p>
              </div>
            </div>
          </div>

          {/* Student Information */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <User className="h-4 w-4" />
              Student Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-600">Name</Label>
                <p className="font-medium">
                  {borrowedBook.student.firstName} {borrowedBook.student.lastName}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Student ID</Label>
                <p className="font-medium">{borrowedBook.student.studentId}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Email</Label>
                <p className="text-sm">{borrowedBook.student.email}</p>
              </div>
            </div>
          </div>

          {/* Borrowing Information */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Borrowing Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-600">Borrowed Date</Label>
                <p className="font-medium">
                  {format(new Date(borrowedBook.borrowedAt), "MMM dd, yyyy")}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Due Date</Label>
                <p className={`font-medium ${isOverdue ? 'text-red-600' : ''}`}>
                  {format(new Date(borrowedBook.dueDate), "MMM dd, yyyy")}
                  {isOverdue && <span className="ml-2 text-red-500">(Overdue)</span>}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="returnedAt">Return Date *</Label>
              <Input
                id="returnedAt"
                type="date"
                {...register("returnedAt")}
                className={errors.returnedAt ? "border-red-500" : ""}
              />
              {errors.returnedAt && (
                <p className="text-sm text-red-500">{errors.returnedAt.message}</p>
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
                    Returning Book...
                  </>
                ) : (
                  "Return Book"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/admin/library/records")}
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