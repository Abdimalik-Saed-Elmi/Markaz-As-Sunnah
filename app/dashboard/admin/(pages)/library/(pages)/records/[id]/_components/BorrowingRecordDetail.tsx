"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, User, Calendar, CheckCircle, AlertTriangle, Clock } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

interface BorrowingRecordDetailProps {
  id: string;
}

export default function BorrowingRecordDetail({ id }: BorrowingRecordDetailProps) {
  const { data: borrowedBook, isLoading, error } = useQuery({
    queryKey: ["borrowed-book", id],
    queryFn: () => axios.get(`${API}/admin/library/borrow/${id}`).then((res) => res.data),
    enabled: !!id,
  });

  if (isLoading) {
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

  const isOverdue = !borrowedBook.returnedAt && new Date(borrowedBook.dueDate) < new Date();
  const isReturned = !!borrowedBook.returnedAt;

  return (
    <div className="my-4 space-y-6 sm:p-6 lg:p-2">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/library/records">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Records
          </Button>
        </Link>
        <h1 className="font-bold text-2xl">Borrowing Record Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Book Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Book Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Title</label>
              <p className="font-semibold text-lg">{borrowedBook.book.title}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Author</label>
              <p className="font-semibold text-lg">{borrowedBook.book.author}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">ISBN</label>
              <p className="font-mono text-lg">{borrowedBook.book.isbn}</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/dashboard/admin/library/profile/${borrowedBook.book.id}`}>
                <Button variant="outline" size="sm">View Book Details</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Student Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Student Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Name</label>
              <p className="font-semibold text-lg">
                {borrowedBook.student.firstName} {borrowedBook.student.lastName}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Student ID</label>
              <p className="font-semibold text-lg">{borrowedBook.student.studentId}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Email</label>
              <p className="text-lg">{borrowedBook.student.email}</p>
            </div>
          </CardContent>
        </Card>

        {/* Borrowing Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Borrowing Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Borrowed Date</label>
              <p className="font-semibold text-lg">
                {format(new Date(borrowedBook.borrowedAt), "MMM dd, yyyy")}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Due Date</label>
              <p className={`font-semibold text-lg ${isOverdue ? 'text-red-600' : ''}`}>
                {format(new Date(borrowedBook.dueDate), "MMM dd, yyyy")}
              </p>
            </div>
            {borrowedBook.returnedAt && (
              <div>
                <label className="text-sm font-medium text-gray-600">Returned Date</label>
                <p className="font-semibold text-lg">
                  {format(new Date(borrowedBook.returnedAt), "MMM dd, yyyy")}
                </p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-600">Status</label>
              <div className="mt-1">
                {isReturned ? (
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Returned
                  </Badge>
                ) : isOverdue ? (
                  <Badge variant="destructive">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Overdue
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    <Clock className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {!isReturned && (
              <Link href={`/dashboard/admin/library/return/${borrowedBook.id}`} className="w-full">
                <Button className="w-full">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Return Book
                </Button>
              </Link>
            )}
            <Link href="/dashboard/admin/library/records" className="w-full">
              <Button variant="outline" className="w-full">
                Back to Records
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 