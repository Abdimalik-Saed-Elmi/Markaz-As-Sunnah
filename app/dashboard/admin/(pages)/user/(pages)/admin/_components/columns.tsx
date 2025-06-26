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
      <Button 
        variant="ghost" 
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} 
        className="font-semibold text-gray-700 hover:bg-gray-50 transition-all duration-200"
      >
        <User className="mr-2 h-4 w-4 text-blue-700" />
        Administrator Name
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="font-medium text-gray-800">
        {row.original.name}
      </div>
    ),
  },

  {
    accessorKey: "contact",
    header: ({ column }) => (
      <div className="font-semibold text-gray-700">
        Contact Information
      </div>
    ),
    cell: ({ row }) => (
      <div className="space-y-2">
        <div className="flex items-center text-sm">
          <PhoneCall className="mr-2 h-3.5 w-3.5 text-green-700" />
          <span className="text-gray-700">
            {row.original.phone}
          </span>
        </div>
        <div className="flex items-center text-sm">
          <Mail className="mr-2 h-3.5 w-3.5 text-blue-700" />
          <span className="text-gray-700">
            {row.original.email}
          </span>
        </div>
      </div>
    ),
  },

  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <div className="font-semibold text-gray-700">
        Registration Date
      </div>
    ),
    cell: ({ row }) => {
      const { createdAt } = row.original;
      if (!createdAt) return <span className="text-gray-400 italic">Not Available</span>;

      return (
        <div className="text-gray-700">
          {format(new Date(createdAt), "MMMM d, yyyy - hh:mm a")}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: ({ column }) => (
      <div className="font-semibold text-gray-700">
        Actions
      </div>
    ),
    cell: ({ row }) => {
      const admin = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-gray-50">
              <MoreHorizontal className="h-4 w-4 text-gray-600" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link 
                href={`/dashboard/admin/user/admin/profile/${admin.id}`} 
                className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50"
              >
                <Eye className="h-4 w-4 text-blue-700" />
                <span>View Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link 
                href={`/dashboard/admin/user/admin/edit/${admin.id}`} 
                className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50"
              >
                <Pencil className="h-4 w-4 text-blue-700" />
                <span>Edit Details</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <DeleteAlertDialog 
               id={admin.id}
                  type="admin"
                  route="admin/user/admin"
                  variant="icon"
                  size="icon"
                  className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                  tooltipText="This will delete this user admin. Anything associated with this type may become invalid." 
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
