"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Edit, Trash2, Check, X, Calendar } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import DeleteAlertDialog from "../../../../_components/DeleteAlertDialog";

export type AcademicPeriodColumn = {
  id: string;
  name: string;
  academicYear: string;
  term: string;
  startDate: Date | null;
  endDate: Date | null;
  status: string;
};

export const columns: ColumnDef<AcademicPeriodColumn>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-transparent hover:text-indigo-600 p-0 font-semibold"
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-full bg-indigo-50">
            <Calendar className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="font-medium text-gray-700">{row.getValue("name")}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "academicYear",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-transparent hover:text-indigo-600 p-0 font-semibold"
        >
          Academic Year
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "term",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-transparent hover:text-indigo-600 p-0 font-semibold"
        >
          Term
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "startDate",
    header: "Start Date",
    cell: ({ row }) => {
      const startDate = row.getValue("startDate");
      if (!startDate) return <span className="text-gray-400">Not set</span>;
      return format(new Date(startDate as string), "MMM dd, yyyy");
    },
  },
  {
    accessorKey: "endDate",
    header: "End Date",
    cell: ({ row }) => {
      const endDate = row.getValue("endDate");
      if (!endDate) return <span className="text-gray-400">Not set</span>;
      return format(new Date(endDate as string), "MMM dd, yyyy");
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <Badge className={`${
          status === "active" ? "bg-green-100 text-green-800" :
          status === "completed" ? "bg-blue-100 text-blue-800" :
          status === "upcoming" ? "bg-amber-100 text-amber-800" :
          "bg-gray-100 text-gray-800"
        }`}>
          {status || "Unknown"}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const period = row.original;

      return (
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/admin/academic/period/profile/${period.id}`} passHref>
            <Button variant="outline" size="sm" className="h-8 w-8 p-0">
              <Calendar className="h-4 w-4 text-blue-600" />
            </Button>
          </Link>
          
          <Link href={`/dashboard/admin/academic/period/edit/${period.id}`} passHref>
            <Button variant="outline" size="sm" className="h-8 w-8 p-0">
              <Edit className="h-4 w-4 text-indigo-600" />
            </Button>
          </Link>
          
          <DeleteAlertDialog 
            id={period.id}
                  type="academic-periods"
                  route="admin/academic/period"
                  variant="icon"
                  size="icon"
                  className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                  tooltipText="This will delete this Academic Period. Anything associated with this type may become invalid."
          />
        </div>
      );
    },
  },
];