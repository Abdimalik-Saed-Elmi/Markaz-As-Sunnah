"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { BookOpen, Users, Clock, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

export default function BorrowingRecords() {
  const institutionSlug = useInstitutionSlug();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: borrowedBooks, isError, isLoading } = useQuery({
    queryKey: ["borrowed-books", statusFilter],
    queryFn: () => {
      const params = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      return axios.get(`${API}/admin/library/borrow${params}`).then((res) => res.data);
    },
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <div>Error loading data</div>;
  }

  // Calculate statistics
  const totalBorrowed = borrowedBooks?.length || 0;
  const activeBorrows = borrowedBooks?.filter((book: any) => !book.returnedAt).length || 0;
  const overdueBooks = borrowedBooks?.filter((book: any) =>
    !book.returnedAt && new Date(book.dueDate) < new Date()
  ).length || 0;
  const returnedBooks = borrowedBooks?.filter((book: any) => book.returnedAt).length || 0;

  return (
    <div className="my-4 space-y-6 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">Borrowing Records</h1>
        <div className="flex gap-2">
          <Link href={pathForAdminInstitution(institutionSlug, "/library")}>
            <Button variant={"outline"}>Back to Library</Button>
          </Link>
          <Link href={pathForAdminInstitution(institutionSlug, "/library/borrow")}>
            <Button variant={"default"}>Borrow Book</Button>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBorrowed}</div>
            <p className="text-xs text-muted-foreground">
              All borrowing records
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Borrows</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{activeBorrows}</div>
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

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Returned</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{returnedBooks}</div>
            <p className="text-xs text-muted-foreground">
              Successfully returned
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Label htmlFor="status-filter">Filter by Status:</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Records</SelectItem>
              <SelectItem value="active">Active Borrows</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="returned">Returned</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable columns={columns} data={borrowedBooks} search={'book.title'} />
    </div>
  );
} 