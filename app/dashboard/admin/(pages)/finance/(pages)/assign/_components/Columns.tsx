"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { format } from "date-fns";

export type StudentFeeColumn = {
  id: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId?: string;
  };
  amount: number;
  feeType: "TUITION" | "SCHOLARSHIP" | "DISCOUNT" | "SPECIAL_FEE";
  description?: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  isActive: boolean;
  academicPeriod?: {
    id: string;
    academicYear: string;
    term: string;
  };
  createdAt: string;
  updatedAt: string;
  // Legacy support
  term?: string;
};

const getFeeTypeColor = (feeType: string) => {
  switch (feeType) {
    case 'TUITION':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'SCHOLARSHIP':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'DISCOUNT':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'SPECIAL_FEE':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getFeeTypeLabel = (feeType: string) => {
  switch (feeType) {
    case 'TUITION':
      return 'Tuition';
    case 'SCHOLARSHIP':
      return 'Scholarship';
    case 'DISCOUNT':
      return 'Discount';
    default:
      return feeType;
  }
};

export const columns: ColumnDef<StudentFeeColumn>[] = [
  {
    accessorKey: "student",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Student Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const student = row.getValue("student") as { firstName: string, lastName: string, studentId?: string };
      return (
        <div className="space-y-1">
          <div className="font-medium text-gray-900">
            {student?.firstName} {student?.lastName}
          </div>
          {student?.studentId && (
            <div className="text-xs text-gray-500">ID: {student.studentId}</div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "feeType",
    header: "Fee Type",
    cell: ({ row }) => {
      const feeType = row.getValue("feeType") as string || row.original.term; // Fallback to legacy term
      const displayType = feeType || "TUITION";
      return (
        <Badge 
          variant="outline" 
          className={`${getFeeTypeColor(displayType)} border`}
        >
          {getFeeTypeLabel(displayType)}
        </Badge>
      );
    },
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = row.getValue("amount") as number;
      const feeType = row.getValue("feeType") as string;
      
      // Show amount in different colors based on type
      let amountClass = "font-medium";
      if (feeType === "SCHOLARSHIP" || feeType === "DISCOUNT") {
        amountClass += " text-green-600";
      } else if (feeType === "SPECIAL_FEE") {
        amountClass += " text-red-600";
      } else {
        amountClass += " text-gray-900";
      }
      
      return <div className={amountClass}>${amount.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: "academicPeriod",
    header: "Academic Period",
    cell: ({ row }) => {
      const academicPeriod = row.getValue("academicPeriod") as { academicYear: string, term: string } | null;
      const legacyTerm = row.original.term;
      
      if (academicPeriod) {
        return (
          <div className="text-sm">
            <div className="font-medium">{academicPeriod.academicYear}</div>
            <div className="text-gray-500">{academicPeriod.term}</div>
          </div>
        );
      } else if (legacyTerm) {
        return <div className="text-sm text-gray-500">{legacyTerm}</div>;
      }
      
      return <div className="text-sm text-gray-400">N/A</div>;
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const description = row.getValue("description") as string;
      return (
        <div className="text-sm text-gray-600 max-w-[200px] truncate" title={description}>
          {description || "No description"}
        </div>
      );
    },
  },
  {
    accessorKey: "effectiveFrom",
    header: "Effective From",
    cell: ({ row }) => {
      return <div className="text-sm text-gray-500">
        {format(new Date(row.getValue("effectiveFrom")), "MMM d, yyyy")}
      </div>;
    },
  },
  {
    accessorKey: "effectiveTo",
    header: "Effective To",
    cell: ({ row }) => {
      const effectiveTo = row.getValue("effectiveTo") as string | null;
      return (
        <div className="text-sm text-gray-500">
          {effectiveTo ? format(new Date(effectiveTo), "MMM d, yyyy") : "Ongoing"}
        </div>
      );
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.getValue("isActive") as boolean;
      const effectiveTo = row.getValue("effectiveTo") as string | null;
      
      if (isActive === false) {
        return <Badge variant="secondary">Inactive</Badge>;
      } else if (effectiveTo && new Date(effectiveTo) < new Date()) {
        return <Badge variant="outline" className="border-orange-200 text-orange-600">Expired</Badge>;
      } else {
        return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
      }
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const studentFee = row.original;
      const [isDeleting, setIsDeleting] = useState(false);
      const queryClient = useQueryClient();

      const handleDelete = async () => {
        try {
          setIsDeleting(true);
          await axios.delete(`${API}/admin/finance/assign/${studentFee.id}`);
          queryClient.invalidateQueries({ queryKey: ["assign-fee"] });
          toast.success("The student fee has been deleted successfully");
        } catch (error: any) {
          toast.error(error.response?.data?.error || "Failed to delete student fee");
        } finally {
          setIsDeleting(false);
        }
      };

      const handleToggleStatus = async () => {
        try {
          await axios.patch(`${API}/admin/finance/assign/${studentFee.id}/toggle`);
          queryClient.invalidateQueries({ queryKey: ["assign-fee"] });
          toast.success(`Fee ${studentFee.isActive ? 'deactivated' : 'activated'} successfully`);
        } catch (error: any) {
          toast.error(error.response?.data?.error || "Failed to update fee status");
        }
      };

      return (
        <div className="flex items-center justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="border border-gray-100 shadow-md">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <Link href={`/dashboard/admin/finance/calculate?studentId=${studentFee.student.id}`}>
                <DropdownMenuItem className="cursor-pointer flex items-center">
                  <Eye className="mr-2 h-4 w-4" />
                  <span>View Details</span>
                </DropdownMenuItem>
              </Link>
              <Link href={`/dashboard/admin/finance/assign/edit/${studentFee.id}`}>
                <DropdownMenuItem className="cursor-pointer flex items-center">
                  <Edit className="mr-2 h-4 w-4" />
                  <span>Edit</span>
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem
                className="cursor-pointer flex items-center"
                onClick={handleToggleStatus}
              >
                <span className="mr-2 h-4 w-4">⏸️</span>
                <span>{studentFee.isActive ? 'Deactivate' : 'Activate'}</span>
              </DropdownMenuItem>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem
                    className="cursor-pointer flex items-center text-red-600 focus:text-red-600"
                    onSelect={(e) => e.preventDefault()}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete the {getFeeTypeLabel(studentFee.feeType || 'fee')} record for {studentFee.student.firstName} {studentFee.student.lastName}.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleDelete}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  },
];