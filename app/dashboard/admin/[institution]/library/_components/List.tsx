"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, Clock, AlertTriangle } from "lucide-react";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

export default function List() {
  const institutionSlug = useInstitutionSlug();
  const { data: books, isError: booksError, isLoading: booksLoading } = useQuery({
    queryKey: ["library-books"],
    queryFn: () => axios.get(`${API}/admin/library`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  const { data: borrowedBooks, isError: borrowedError, isLoading: borrowedLoading } = useQuery({
    queryKey: ["borrowed-books"],
    queryFn: () => axios.get(`${API}/admin/library/borrow`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (booksLoading || borrowedLoading) {
    return <Loading />;
  }

  if (booksError || borrowedError) {
    return <div>Error loading data</div>;
  }

  // Calculate statistics
  const totalBooks = books?.length || 0;
  const totalCopies = books?.reduce((sum: number, book: any) => sum + book.quantity, 0) || 0;
  const borrowedCopies = books?.reduce((sum: number, book: any) => sum + (book.borrowedQuantity ?? 0), 0) || 0;
  const overdueBooks = borrowedBooks?.filter((book: any) =>
    !book.returnedAt && new Date(book.dueDate) < new Date()
  ).length || 0;

  return (
    <div className="my-4 space-y-6 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">Library Management</h1>
        <div className="flex gap-2">
          <Link href={pathForAdminInstitution(institutionSlug, "/library/add")}>
            <Button variant={"default"}>Add Book</Button>
          </Link>
          <Link href={pathForAdminInstitution(institutionSlug, "/library/borrow")}>
            <Button variant={"outline"}>Borrow Book</Button>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBooks}</div>
            <p className="text-xs text-muted-foreground">
              Unique titles in library
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Copies</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCopies}</div>
            <p className="text-xs text-muted-foreground">
              All book copies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Borrowed</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{borrowedCopies}</div>
            <p className="text-xs text-muted-foreground">
              Currently borrowed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueBooks}</div>
            <p className="text-xs text-muted-foreground">
              Past due date
            </p>
          </CardContent>
        </Card>
      </div>

      <DataTable columns={columns} data={books} search={'title'} />
    </div>
  );
} 