import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Eye, MoreHorizontal, Pencil, PhoneCall, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";

interface Admin {
  id: string;
  name: string;
  phone: string;
  email: String;
  createdAt: Date;
  updatedAt: Date;
}

export const columns: ColumnDef<Admin>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="hover:bg-gray-100 transition-all duration-300">
        <User className="mr-2 h-4 w-4 text-blue-600" />
        Name
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-500 animate-pulse" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="font-medium text-gray-700 hover:text-blue-600 transition-all duration-300">
        {row.original.name}
      </div>
    ),
  },

  {
    accessorKey: "contact",
    header: "Contact Info",
    cell: ({ row }) => (
      <div className="space-y-1">
        <div className="flex items-center text-sm">
          <PhoneCall className="mr-2 h-3 w-3 text-green-600" />
          <span className="text-gray-700 hover:text-green-600 transition-colors duration-200">
            {row.original.phone}
          </span>
        </div>
        <div className="flex items-center text-sm">
          <Mail className="mr-2 h-3 w-3 text-blue-600" />
          <span className="text-gray-700 hover:text-blue-600 transition-colors duration-200">
            {row.original.email}
          </span>
        </div>
      </div>
    ),
  },

  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      const { createdAt } = row.original;
      if (!createdAt) return <span className="text-gray-500 italic">Not Available</span>;

      return (
        <div className="font-medium text-gray-700 hover:text-blue-600 transition-all duration-200">
          {format(new Date(createdAt), "MMMM d, yyyy - hh:mm a")}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const admin = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-2">
              <MoreHorizontal className="h-5 w-5 text-gray-600" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/admin/user/admin/profile/${admin.id}`} className="flex items-center space-x-2 px-3 py-2">
                <Eye className="h-4 w-4" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/admin/user/admin/edit/${admin.id}`} className="flex items-center space-x-2 px-3 py-2">
                <Pencil className="h-4 w-4" />
                <span>Edit</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <DeleteAlertDialog id={admin.id} type="admin" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
