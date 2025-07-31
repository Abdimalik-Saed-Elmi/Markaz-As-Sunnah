"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./Columns";
import { Plus, FileSpreadsheet, Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CategoryList() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ["assign-fee"],
    queryFn: () => axios.get(`${API}/admin/finance/assign`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <div className="p-4 text-red-500">Error loading fee assignments</div>;
  }

  // Handle both old and new API response formats
  const feeData = data?.data || data || [];
  const summary = data?.summary || [];
  const statistics = data?.statistics;

  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Student Fee Management</h1>
          <p className="text-gray-500">Manage student fees, scholarships, and discounts</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/admin/finance/assign/bulk">
            <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Bulk Assign
            </Button>
          </Link>
          <Link href="/dashboard/admin/finance/overview">
            <Button variant="outline" className="border-green-200 text-green-600 hover:bg-green-50">
              <Calculator className="mr-2 h-4 w-4" />
              Overview
            </Button>
          </Link>
          <Link href="/dashboard/admin/finance/assign/add">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="mr-2 h-4 w-4" />
              Assign Fee
            </Button>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold">{statistics.totalStudents}</p>
                </div>
                <Badge variant="secondary">{statistics.studentsWithFees} with fees</Badge>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Tuition</p>
                  <p className="text-2xl font-bold">${statistics.totalTuitionAmount.toLocaleString()}</p>
                </div>
                <Badge variant="outline" className="text-blue-600 border-blue-200">Tuition</Badge>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Scholarships</p>
                  <p className="text-2xl font-bold text-green-600">${statistics.totalScholarshipAmount.toLocaleString()}</p>
                </div>
                <Badge variant="outline" className="text-green-600 border-green-200">
                  {statistics.studentsWithScholarships} students
                </Badge>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Effective Amount</p>
                  <p className="text-2xl font-bold">${statistics.totalEffectiveAmount.toLocaleString()}</p>
                </div>
                <Badge variant="outline" className="text-purple-600 border-purple-200">
                  {statistics.averageScholarshipPercentage}% avg savings
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="bg-white rounded-md border border-gray-200">
        <DataTable 
          columns={columns} 
          data={feeData} 
          search={'student.firstName'} 
        />
      </div>
    </div>
  );
}