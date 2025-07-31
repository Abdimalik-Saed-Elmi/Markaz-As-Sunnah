"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal, Edit, Trash2, Eye, AlertCircle, ReceiptIcon, Ban } from "lucide-react";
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
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";

export type FeeColumn = {
  id: string;
  student: {
    firstName: string;
    lastName: string;
    studentId: string;
  };
  category: {
    name: string;
  };
  academicPeriod: {
      academicYear: string;
      term: string;
  };
  amount: number;
  status: "PAID" | "UNPAID" | "PARTIAL";
  dueDate: string;
  paidDate?: string;
  createdAt: string;
};

export const columns: ColumnDef<FeeColumn>[] = [
  {
    accessorKey: "student.studentId",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Student ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <div className="font-medium">{row.original.student.studentId}</div>;
    },
  },
  {
    accessorKey: "student",
    header: "Student Name",
    cell: ({ row }) => {
      const student = row.original.student;
      return (
        <div className="font-medium">
          {student.firstName} {student.lastName}
        </div>
      );
    },
  },
  {
    accessorKey: "category.name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Category
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <div>{row.original.category.name}</div>;
    },
  },
  {
    accessorKey: "academicPeriod.name",
    header: "Academic Period",
    cell: ({ row }) => {
      return <div>{row.original.academicPeriod.academicYear} {row.original.academicPeriod.term}</div>;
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
      const amount = parseFloat(row.getValue("amount"));
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);

      return <div className="font-medium tabular-nums text-right">{formatted}</div>;
    },
  },
  {
    accessorKey: "status",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const status = row.getValue("status") as string;

      return (
        <div className="flex justify-start">
          <Badge
            className={
              status === "PAID"
                ? "bg-green-100 text-green-800 hover:bg-green-100"
                : status === "PARTIAL"
                ? "bg-amber-100 text-amber-800 hover:bg-amber-100"
                : "bg-red-100 text-red-800 hover:bg-red-100"
            }
          >
            {status === "PAID" && "Paid"}
            {status === "PARTIAL" && "Partial"}
            {status === "UNPAID" && "Unpaid"}
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: "dueDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Due Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const dueDate = new Date(row.getValue("dueDate"));
      const now = new Date();
      const isOverdue = dueDate < now && row.original.status !== "PAID";
      
      return (
        <div className="flex items-center gap-2">
          <div className={isOverdue ? "text-red-600 font-medium" : ""}>
            {format(dueDate, "MMM d, yyyy")}
          </div>
          {isOverdue && <AlertCircle className="h-4 w-4 text-red-600" />}
        </div>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const fee = row.original;
      const [deleteLoading, setDeleteLoading] = useState(false);
      const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
      const queryClient = useQueryClient();

      const handleDelete = async () => {
        try {
          setDeleteLoading(true);
          await axios.delete(`${API}/admin/finance/fee/${fee.id}`);
          toast.success("Fee deleted successfully");
          queryClient.invalidateQueries({ queryKey: ["fees"] });
        } catch (error: any) {
          console.error("Error deleting fee:", error);
          toast.error(error.response?.data?.error || "Failed to delete fee");
        } finally {
          setDeleteLoading(false);
        }
      };

      const handleStatusUpdate = async (status: "PAID" | "PARTIAL" | "UNPAID") => {
        try {
          setStatusUpdateLoading(true);
          await axios.patch(`${API}/admin/finance/fee/${fee.id}`, { status });
          toast.success(`Fee marked as ${status.toLowerCase()}`);
          queryClient.invalidateQueries({ queryKey: ["fees"] });
        } catch (error: any) {
          console.error("Error updating fee status:", error);
          toast.error(error.response?.data?.error || "Failed to update fee status");
        } finally {
          setStatusUpdateLoading(false);
        }
      };

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            
            <Link href={`/dashboard/admin/finance/fee/detail/${fee.id}`}>
              <DropdownMenuItem>
                <Eye className="mr-2 h-4 w-4" /> View Details
              </DropdownMenuItem>
            </Link>
            
            <Link href={`/dashboard/admin/finance/fee/edit/${fee.id}`}>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" /> Edit
              </DropdownMenuItem>
            </Link>

            <DropdownMenuItem 
              disabled={fee.status === "PAID" || statusUpdateLoading} 
              onClick={() => handleStatusUpdate("PAID")}
            >
              <ReceiptIcon className="mr-2 h-4 w-4 text-green-600" /> Mark as Paid
            </DropdownMenuItem>

            <DropdownMenuItem 
              disabled={fee.status === "PARTIAL" || statusUpdateLoading} 
              onClick={() => handleStatusUpdate("PARTIAL")}
            >
              <ReceiptIcon className="mr-2 h-4 w-4 text-amber-600" /> Mark as Partial
            </DropdownMenuItem>

            <DropdownMenuItem 
              disabled={fee.status === "UNPAID" || statusUpdateLoading} 
              onClick={() => handleStatusUpdate("UNPAID")}
            >
              <Ban className="mr-2 h-4 w-4 text-red-600" /> Mark as Unpaid
            </DropdownMenuItem>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Trash2 className="mr-2 h-4 w-4 text-red-600" /> Delete
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete this fee record. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {deleteLoading ? "Deleting..." : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
