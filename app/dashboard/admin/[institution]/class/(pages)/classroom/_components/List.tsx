"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";
import { useState } from "react";
import { Plus, Download, Filter } from "lucide-react";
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

export default function List() {
  const institutionSlug = useInstitutionSlug();
  const [filters, setFilters] = useState({
    gradeId: "",
    academicPeriodId: "",
  });

  // Set up query parameters
  const queryParams = new URLSearchParams();
  if (filters.gradeId) queryParams.append("gradeId", filters.gradeId);
  if (filters.academicPeriodId) queryParams.append("academicPeriodId", filters.academicPeriodId);
  
  // Classrooms query
  const { data, isError, isLoading } = useQuery({
    queryKey: ["classroom", filters],
    queryFn: () => axios.get(`${API}/admin/class/classroom?${queryParams}`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  // Grades query
  const { data: grades } = useQuery({
    queryKey: ["grade"],
    queryFn: () => axios.get(`${API}/admin/class/grade`).then((res) => res.data),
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
    alert("Export functionality would be implemented here");
  };

  const resetFilters = () => {
    setFilters({
      gradeId: "",
      academicPeriodId: "",
    });
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <div className="p-4 text-red-500">Error loading classrooms</div>;
  }

  // Make sure data is an array
  const classrooms = Array.isArray(data) ? data : [];

  // Calculate summary stats
  const totalClassrooms = classrooms.length;
  
  // Group classrooms by grade for stats
  const classesByGrade = classrooms.reduce((acc: any, classroom: any) => {
    const gradeName = classroom.grade?.gradeName || "Unassigned";
    if (!acc[gradeName]) acc[gradeName] = 0;
    acc[gradeName]++;
    return acc;
  }, {});

  // Group classrooms by academic period for stats
  const classesByPeriod = classrooms.reduce((acc: any, classroom: any) => {
    const periodName = classroom.AcademicPeriod?.name || "Unassigned";
    if (!acc[periodName]) acc[periodName] = 0;
    acc[periodName]++;
    return acc;
  }, {});

  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Classroom Management</h1>
          <p className="text-gray-500">View and manage school classrooms</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={pathForAdminInstitution(institutionSlug, "/class/classroom/add")}>
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="mr-2 h-4 w-4" /> Add Classroom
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
            <CardTitle className="text-sm text-gray-500">Total Classrooms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClassrooms}</div>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></div>
                <span className="text-xs text-gray-600">
                  {classrooms.filter(c => c.status !== "INACTIVE").length} Active
                </span>
              </div>
              {classrooms.some(c => c.status === "INACTIVE") && (
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-gray-300 rounded-full mr-1.5"></div>
                  <span className="text-xs text-gray-600">
                    {classrooms.filter(c => c.status === "INACTIVE").length} Inactive
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Classes by Branch</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {Object.keys(classesByGrade).length}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Different branch levels with assigned classes
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">Academic Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600">
              {Object.keys(classesByPeriod).length}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Academic periods with assigned classes
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
          <CardDescription>Filter classrooms by branch and academic period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Branch</label>
              <Select
                value={filters.gradeId}
                onValueChange={(value) => setFilters({ ...filters, gradeId: value === "ALL" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Branches</SelectItem>
                  {grades?.map((grade: any) => (
                    <SelectItem key={grade.id} value={grade.id}>
                      {grade.gradeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Academic Period</label>
              <Select
                value={filters.academicPeriodId}
                onValueChange={(value) => setFilters({ ...filters, academicPeriodId: value === "ALL" ? "" : value })}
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
              <label className="text-sm font-medium">&nbsp;</label>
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
          <DataTable columns={columns} data={classrooms} search="className" />
        </CardContent>
      </Card>
    </div>
  );
}
