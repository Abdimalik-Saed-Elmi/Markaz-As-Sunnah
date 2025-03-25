import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  Eye,
  Mail,
  MoreHorizontal,
  Pencil,
  Shield,
  User,
} from "lucide-react";
import Link from "next/link";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";

interface Users {
  id: string;
  no: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  employeeName?: string;
}

export const columns: ColumnDef<Users>[] = [
  {
    id: "no",
    header: "No",
    cell: ({ row }) => (
      <span className="font-medium text-gray-700">{row.index + 1}</span>
    ),
  },

  {
    accessorKey: "employeeName",
    header: "Employee",
    cell: ({ row }) => (
      <div className="font-medium text-gray-700 hover:text-blue-600 transition-colors duration-300">
        {row.original.employeeName || "N/A"}
      </div>
    ),
  },

  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <div className="flex items-center space-x-2 text-gray-700">
        <Mail className="h-4 w-4 text-blue-600" />
        <span>{row.original.email}</span>
      </div>
    ),
  },

  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <div className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm inline-block">
        {row.original.role}
      </div>
    ),
  },

  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      const { createdAt } = row.original;
      if (!createdAt) return <span className="text-gray-500 italic">Not Available</span>;

      const formattedDate = format(new Date(createdAt), "MMMM d, yyyy - hh:mm a");

      return (
        <div className="font-medium text-gray-700 hover:text-blue-600 transition-colors duration-300">
          {formattedDate}
        </div>
      );
    },
  },

  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const user = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-2">
              <MoreHorizontal className="h-5 w-5 text-gray-600" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {/* <DropdownMenuItem asChild>
              <Link href={`/dashboard/admin/users/view/${user.id}`} className="flex items-center space-x-2 px-3 py-2">
                <Eye className="h-4 w-4 text-blue-600" />
                <span>View</span>
              </Link>
            </DropdownMenuItem> */}
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/admin/users/edit/${user.id}`} className="flex items-center space-x-2 px-3 py-2">
                <Pencil className="h-4 w-4 text-gray-700" />
                <span>Edit</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <DeleteAlertDialog id={user.id} type="users" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
