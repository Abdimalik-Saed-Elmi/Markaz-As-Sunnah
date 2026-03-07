"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, Users, Calendar, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

interface BookProfileProps {
  id: string;
}

export default function BookProfile({ id }: BookProfileProps) {
  const institutionSlug = useInstitutionSlug();
  const { data: book, isLoading, error } = useQuery({
    queryKey: ["library-book", id],
    queryFn: () => axios.get(`${API}/admin/library/${id}`).then((res) => res.data),
    enabled: !!id,
  });

  const { data: borrowedBooks } = useQuery({
    queryKey: ["borrowed-books", "book", id],
    queryFn: () => axios.get(`${API}/admin/library/borrow?bookId=${id}`).then((res) => res.data),
    enabled: !!id,
  });

  if (isLoading) {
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

  if (!book) {
    return (
      <div className="my-4 space-y-6 sm:p-6 lg:p-2">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Book Not Found</h1>
          <p className="text-gray-600 mt-2">The book was not found</p>
          <Link href="/dashboard/admin/library">
            <Button className="mt-4">Back to Library</Button>
          </Link>
        </div>
      </div>
    );
  }

  const activeBorrows = borrowedBooks?.filter((borrow: any) => !borrow.returnedAt) || [];
  const overdueBorrows = activeBorrows.filter((borrow: any) => new Date(borrow.dueDate) < new Date());

  return (
    <div className="my-4 space-y-6 sm:p-6 lg:p-2">
      <div className="flex items-center gap-4">
        <Link href={pathForAdminInstitution(institutionSlug, "/library")}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Library
          </Button>
        </Link>
        <h1 className="font-bold text-2xl">Book Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Book Information */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Book Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Title</label>
                  <p className="font-semibold text-lg">{book.title}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Author</label>
                  <p className="font-semibold text-lg">{book.author}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">ISBN</label>
                  <p className="font-mono text-lg">{book.isbn}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Category</label>
                  <p className="text-lg">{book.category || "General"}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{book.quantity}</div>
                  <div className="text-sm text-gray-600">Total Copies</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{book.availableQuantity}</div>
                  <div className="text-sm text-gray-600">Available</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{book.borrowedQuantity}</div>
                  <div className="text-sm text-gray-600">Borrowed</div>
                </div>
              </div>

              <div className="flex gap-2">
                <Link href={`/dashboard/admin/library/edit/${book.id}`}>
                  <Button variant="outline">Edit Book</Button>
                </Link>
                <Link href={`/dashboard/admin/library/borrow?bookId=${book.id}`}>
                  <Button>Borrow Book</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistics */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Added Date</span>
                <span className="font-medium">{format(new Date(book.createdAt), "MMM dd, yyyy")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last Updated</span>
                <span className="font-medium">{format(new Date(book.updatedAt), "MMM dd, yyyy")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status</span>
                <Badge variant={book.availableQuantity > 0 ? "default" : "secondary"}>
                  {book.availableQuantity > 0 ? "Available" : "All Borrowed"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {activeBorrows.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Borrows</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activeBorrows.slice(0, 3).map((borrow: any) => (
                    <div key={borrow.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">
                            {borrow.student.firstName} {borrow.student.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{borrow.student.studentId}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-600">Due: {format(new Date(borrow.dueDate), "MMM dd")}</p>
                          {new Date(borrow.dueDate) < new Date() && (
                            <Badge variant="destructive" className="text-xs">Overdue</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {activeBorrows.length > 3 && (
                    <p className="text-xs text-gray-500 text-center">
                      +{activeBorrows.length - 3} more borrows
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 