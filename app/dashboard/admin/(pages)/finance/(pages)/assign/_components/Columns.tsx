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
  };
  amount: number;
  term: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  createdAt: string;
  updatedAt: string;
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
      const student = row.getValue("student") as { firstName: string, lastName: string };
      return (
        <div className="font-medium text-gray-900">
          {student?.firstName} {student?.lastName}
        </div>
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
      return <div className="font-medium">${row.getValue("amount")}</div>;
    },
  },
  {
    accessorKey: "term",
    header: "Term",
    cell: ({ row }) => {
      return <div className="text-gray-500">{row.getValue("term")}</div>;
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
      const effectiveTo = row.getValue("effectiveTo");
      return <div className="text-sm text-gray-500">
        {effectiveTo ? format(new Date(effectiveTo as string), "MMM d, yyyy") : "Current"}
      </div>;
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
          await axios.delete(`${API}/admin/finance/student-fee/${studentFee.id}`);
          queryClient.invalidateQueries({ queryKey: ["student-fees"] });
          toast.success("The student fee has been deleted successfully");
        } catch (error: any) {
          toast.error(error.response?.data?.error || "Failed to delete student fee");
        } finally {
          setIsDeleting(false);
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
              <Link href={`/dashboard/admin/finance/student-fee/${studentFee.id}`}>
                <DropdownMenuItem className="cursor-pointer flex items-center">
                  <Eye className="mr-2 h-4 w-4" />
                  <span>View Details</span>
                </DropdownMenuItem>
              </Link>
              <Link href={`/dashboard/admin/finance/student-fee/edit/${studentFee.id}`}>
                <DropdownMenuItem className="cursor-pointer flex items-center">
                  <Edit className="mr-2 h-4 w-4" />
                  <span>Edit</span>
                </DropdownMenuItem>
              </Link>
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
                      This will permanently delete the fee record for {studentFee.student.firstName} {studentFee.student.lastName}.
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