"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./Columns";
import { Plus, Download, Filter } from "lucide-react";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

export default function List() {
  const [filters, setFilters] = useState({
    status: "",
    categoryId: "",
    academicPeriodId: "",
    dueDate: null as Date | null,
  });

  // Set up query parameters
  const queryParams = new URLSearchParams();
  if (filters.status) queryParams.append("status", filters.status);
  if (filters.categoryId) queryParams.append("categoryId", filters.categoryId);
  if (filters.academicPeriodId) queryParams.append("academicPeriodId", filters.academicPeriodId);
  
  // Fees query
  const { data, isError, isLoading } = useQuery({
    queryKey: ["fees", filters],
    queryFn: () => axios.get(`${API}/admin/finance/fee?${queryParams}`).then((res) => res.data),
    staleTime: 30 * 1000,
    retry: 1,
  });

  // Categories query
  const { data: categories } = useQuery({
    queryKey: ["fee-categories"],
    queryFn: () => axios.get(`${API}/admin/finance/category`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 1,
  });

  // Academic periods query
  const { data: academicPeriods } = useQuery({
    queryKey: ["academic-periods"],
    queryFn: () => axios.get(`${API}/admin/academic/period`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 1,
  });

  const handleExport = () => {
    // Placeholder for export functionality
    // In a real implementation, you would make an API call to generate a CSV or Excel file
    // and then download it
    alert("Export functionality would be implemented here");
  };

  const resetFilters = () => {
    setFilters({
      status: "",
      categoryId: "",
      academicPeriodId: "",
      dueDate: null,
    });
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <div className="p-4 text-red-500">Error loading fees</div>;
  }

  const fees = data.fees || [];
  const totalAmount = fees.reduce((sum: number, fee: any) => sum + fee.amount, 0);
  const paidFees = fees.filter((fee: any) => fee.status === "PAID");
  const paidAmount = paidFees.reduce((sum: number, fee: any) => sum + fee.amount, 0);
  const unpaidAmount = totalAmount - paidAmount;

  console.log('fees', fees)
  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Fee Management</h1>
          <p className="text-gray-500">Manage student fees and payments</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/admin/finance/fee/add">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="mr-2 h-4 w-4" /> Add Fee
            </Button>
          </Link>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Total Fees</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(totalAmount)}
            </div>
            <p className="text-xs text-gray-500 mt-1">{fees.length} fee records</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Collected Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(paidAmount)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {paidFees.length} paid fees ({totalAmount > 0 ? ((paidAmount / totalAmount) * 100).toFixed(1) : 0}%)
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Outstanding Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(unpaidAmount)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {fees.length - paidFees.length} unpaid fees ({totalAmount > 0 ? ((unpaidAmount / totalAmount) * 100).toFixed(1) : 0}%)
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
          <CardDescription>Filter fees by various criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters({ ...filters, status: value === "ALL" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="UNPAID">Unpaid</SelectItem>
                  <SelectItem value="PARTIAL">Partial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select
                value={filters.categoryId}
                onValueChange={(value) => setFilters({ ...filters, categoryId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Categories</SelectItem>
                  {categories?.map((category: any) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Academic Period</label>
              <Select
                value={filters.academicPeriodId}
                onValueChange={(value) => setFilters({ ...filters, academicPeriodId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Periods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Periods</SelectItem>
                  {academicPeriods?.map((period: any) => (
                    <SelectItem key={period.id} value={period.id}>
                      {period.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Due Date</label>
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="ml-auto"
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <DataTable columns={columns} data={fees} search="student.studentId" />
        </CardContent>
      </Card>
    </div>
  );
}
