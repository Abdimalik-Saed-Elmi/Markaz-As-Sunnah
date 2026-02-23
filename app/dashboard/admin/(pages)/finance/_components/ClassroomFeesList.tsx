'use client';

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState, useEffect } from "react";
import { API } from "@/lib/config";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Filter, Download, Eye, School2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { DataTable } from "@/components/ui/dataTable";
import { ColumnDef } from "@tanstack/react-table";

type FeeStatus = "PAID" | "PARTIAL" | "UNPAID";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
}

interface Fee {
  id: string;
  student: Student;
  amount: number;
  dueDate: string;
  status: FeeStatus;
  category: {
    name: string;
  };
}

interface ClassroomFees {
  id: string;
  className: string;
  grade: {
    id: string;
    gradeName: string;
  };
  academicPeriod: {
    id: string;
    name: string;
  } | null;
  studentCount: number;
  fees: Fee[];
  statistics: {
    totalFees: number;
    paidFees: number;
    partialFees: number;
    unpaidFees: number;
    collectionRate: number;
  };
}

const feeColumns: ColumnDef<Fee>[] = [
  {
    accessorKey: "student.firstName",
    header: "Student",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{`${row.original.student.firstName} ${row.original.student.lastName}`}</div>
        <div className="text-sm text-muted-foreground">{row.original.student.studentId}</div>
      </div>
    ),
  },
  {
    accessorKey: "category.name",
    header: "Fee Type",
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => <div className="font-medium">$ {row.original.amount.toFixed(2)}</div>,
  },
  {
    accessorKey: "dueDate",
    header: "Due Date",
    cell: ({ row }) => format(new Date(row.original.dueDate), "MMM d, yyyy"),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge 
          className={
            status === "PAID" ? "bg-green-100 text-green-800 hover:bg-green-200" :
            status === "PARTIAL" ? "bg-amber-100 text-amber-800 hover:bg-amber-200" :
            "bg-red-100 text-red-800 hover:bg-red-200"
          }
        >
          {status}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <Link href={`/dashboard/admin/finance/fee/detail/${row.original.id}`}>
        <Button variant="ghost" size="icon">
          <Eye className="h-4 w-4" />
        </Button>
      </Link>
    ),
  },
];

export default function ClassroomFeesList() {
  const [filters, setFilters] = useState({
    gradeId: "__all__",
    academicPeriodId: "__all__",
    status: "__all__",
  });
  
  // Queries for filter options
  const { data: grades, isLoading: gradesLoading } = useQuery({
    queryKey: ["grades"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/class/grade`);
      return response.data;
    }
  });

  const { data: academicPeriods, isLoading: periodsLoading } = useQuery({
    queryKey: ["academic-periods"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/academic/periods`);
      return response.data;
    }
  });

  // Query for classroom fees with filters (__all__ means no filter)
  const queryParams = new URLSearchParams();
  if (filters.gradeId && filters.gradeId !== "__all__") queryParams.append("gradeId", filters.gradeId);
  if (filters.academicPeriodId && filters.academicPeriodId !== "__all__") queryParams.append("academicPeriodId", filters.academicPeriodId);
  if (filters.status && filters.status !== "__all__") queryParams.append("status", filters.status);
  
  const { data: classroomFees, isLoading: feesLoading } = useQuery({
    queryKey: ["classroom-fees", filters],
    queryFn: async () => {
      const response = await axios.get(
        `${API}/admin/finance/fee/classroom?${queryParams.toString()}`
      );
      return response.data as ClassroomFees[];
    }
  });

  const [expandedClassrooms, setExpandedClassrooms] = useState<Record<string, boolean>>({});

  // Initialize all classrooms as collapsed
  useEffect(() => {
    if (classroomFees && classroomFees.length > 0) {
      const initialState = classroomFees.reduce((acc, classroom) => {
        acc[classroom.id] = false;
        return acc;
      }, {} as Record<string, boolean>);
      
      setExpandedClassrooms(initialState);
    }
  }, [classroomFees]);

  const toggleExpand = (classroomId: string) => {
    setExpandedClassrooms(prev => ({
      ...prev,
      [classroomId]: !prev[classroomId]
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-blue-900 tracking-tight">Classroom Fee Collection</h2>
          <p className="text-muted-foreground mt-1">View and manage fees by classroom</p>
        </div>
        
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          <Select
            value={filters.gradeId}
            onValueChange={(value) => setFilters({ ...filters, gradeId: value })}
          >
            <SelectTrigger className="w-[180px] bg-white">
              <SelectValue placeholder="Select Branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Branches</SelectItem>
              {grades?.map((grade: any) => (
                <SelectItem key={grade.id} value={grade.id}>
                  {grade.gradeName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select
            value={filters.academicPeriodId}
            onValueChange={(value) => setFilters({ ...filters, academicPeriodId: value })}
          >
            <SelectTrigger className="w-[180px] bg-white">
              <SelectValue placeholder="Select Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Periods</SelectItem>
              {academicPeriods?.map((period: any) => (
                <SelectItem key={period.id} value={period.id}>
                  {period.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select
            value={filters.status}
            onValueChange={(value) => setFilters({ ...filters, status: value })}
          >
            <SelectTrigger className="w-[180px] bg-white">
              <SelectValue placeholder="Fee Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Statuses</SelectItem>
              <SelectItem value="PAID">Paid</SelectItem>
              <SelectItem value="PARTIAL">Partial</SelectItem>
              <SelectItem value="UNPAID">Unpaid</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" className="bg-white">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {feesLoading ? (
        <div className="h-96 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="ml-2 text-lg text-blue-600">Loading classroom fees...</span>
        </div>
      ) : classroomFees && classroomFees.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {classroomFees.map((classroom) => (
            <Card key={classroom.id} className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader 
                className="bg-gradient-to-r from-blue-50 to-indigo-50 cursor-pointer"
                onClick={() => toggleExpand(classroom.id)}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-blue-100 p-3 rounded-lg mr-4">
                      <School2 className="h-5 w-5 text-blue-700" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-blue-900">
                        {classroom.grade.gradeName} - {classroom.className}
                      </CardTitle>
                      <p className="text-sm text-blue-600">
                        {classroom.academicPeriod?.name || 'No Academic Period'} • {classroom.studentCount} Students
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center mt-4 md:mt-0 space-x-6">
                    <div className="text-right">
                      <div className="text-sm text-blue-600">Total Fees</div>
                      <div className="font-bold text-lg">${classroom.statistics.totalFees.toFixed(2)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-green-600">Collection Rate</div>
                      <div className="font-bold text-lg">{classroom.statistics.collectionRate.toFixed(1)}%</div>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(classroom.id);
                      }}
                    >
                      {expandedClassrooms[classroom.id] ? 'Hide Details' : 'View Details'}
                    </Button>
                  </div>
                </div>
                
                <div className="mt-4">
                  <Progress 
                    value={classroom.statistics.collectionRate} 
                    className="h-3 w-full bg-gray-100"
                  />
                  <div className="flex justify-between mt-1 text-xs">
                    <div className="flex space-x-2">
                      <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                        Paid: ${classroom.statistics.paidFees.toFixed(2)}
                      </Badge>
                      <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">
                        Partial: ${classroom.statistics.partialFees.toFixed(2)}
                      </Badge>
                      <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">
                        Unpaid: ${classroom.statistics.unpaidFees.toFixed(2)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              {expandedClassrooms[classroom.id] && (
                <CardContent className="p-6">
                  {classroom.fees.length > 0 ? (
                    <DataTable columns={feeColumns} data={classroom.fees} />
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      No fee records found for this classroom
                    </div>
                  )}
                </CardContent>
              )}
              
              {expandedClassrooms[classroom.id] && (
                <CardFooter className="bg-gray-50 flex justify-end py-3 px-6">
                  <Link href={`/dashboard/admin/finance/fee?classroomId=${classroom.id}`}>
                    <Button variant="outline" size="sm">
                      View All Fees
                    </Button>
                  </Link>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
            <Filter className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No Classroom Fees Found</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Try adjusting your filters or adding classroom fees to see them displayed here.
          </p>
          <div className="mt-6">
            <Link href="/dashboard/admin/finance/fee/add">
              <Button>
                Add New Fee
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
