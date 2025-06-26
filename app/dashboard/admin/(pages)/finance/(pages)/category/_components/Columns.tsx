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

export type CategoryColumn = {
  id: string;
  name: string;
  description: string;
  isRequired: boolean;
  createdAt: string;
  updatedAt: string;
};

export const columns: ColumnDef<CategoryColumn>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Category Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="font-medium text-gray-900">{row.getValue("name")}</div>
      );
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const description = row.getValue("description") as string;
      return (
        <div className="max-w-[300px] truncate text-gray-500">
          {description || "No description"}
        </div>
      );
    },
  },
  {
    accessorKey: "isRequired",
    header: "Required",
    cell: ({ row }) => {
      return row.getValue("isRequired") ? (
        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Required</Badge>
      ) : (
        <Badge variant="outline" className="text-gray-500">Optional</Badge>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => {
      return <div className="text-sm text-gray-500">{format(new Date(row.getValue("createdAt")), "MMM d, yyyy")}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const category = row.original;
      const [isDeleting, setIsDeleting] = useState(false);
      const queryClient = useQueryClient();

      const handleDelete = async () => {
        try {
          setIsDeleting(true);
          await axios.delete(`${API}/admin/finance/category/${category.id}`);
          queryClient.invalidateQueries({ queryKey: ["fee-categories"] });
          toast.success("The fee category has been deleted successfully");
        } catch (error: any) {
          toast.error(error.response?.data?.error || "Failed to delete category");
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
              <Link href={`/dashboard/admin/finance/category/${category.id}`}>
                <DropdownMenuItem className="cursor-pointer flex items-center">
                  <Eye className="mr-2 h-4 w-4" />
                  <span>View Details</span>
                </DropdownMenuItem>
              </Link>
              <Link href={`/dashboard/admin/finance/category/edit/${category.id}`}>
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
                        ? `This category is used by $ fee records. You cannot delete it.`
                      This will permanently delete the "${category.name}" category.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleDelete} 
                      className="bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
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