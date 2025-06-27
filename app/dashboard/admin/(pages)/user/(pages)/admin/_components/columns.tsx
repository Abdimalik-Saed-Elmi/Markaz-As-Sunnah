import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Eye, MoreHorizontal, Pencil, PhoneCall, Mail, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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
        className="group hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-300 rounded-lg"
      >
        <User className="mr-2 h-4 w-4 text-blue-600 group-hover:scale-125 group-hover:rotate-12 transition-transform duration-300" />
        Administrator Name
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-500 group-hover:text-blue-600 group-hover:rotate-180 transition-all duration-500" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="font-medium text-gray-800 dark:text-gray-200 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-300 bg-blue-50/50 dark:bg-blue-900/20 p-2.5 rounded-md hover:bg-blue-100/70 dark:hover:bg-blue-800/40 hover:scale-105 transform">
        {row.original.name}
      </div>
    ),
  },

  {
    accessorKey: "contact",
    header: () => (
      <div className="flex items-center space-x-2 font-semibold text-gray-700">
        <PhoneCall className="h-4 w-4 text-green-600" />
        <Mail className="h-4 w-4 text-blue-600" />
        <span>Contact Information</span>
      </div>
    ),
    cell: ({ row }) => (
      <div className="space-y-2 p-3 bg-gray-50/50 dark:bg-gray-800/30 rounded-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center text-sm group cursor-pointer">
                <div className="p-1.5 bg-green-100 dark:bg-green-900/40 rounded-full mr-2 group-hover:bg-green-200 dark:group-hover:bg-green-800 transition-colors">
                  <PhoneCall className="h-3 w-3 text-green-600 dark:text-green-400 group-hover:text-green-700 group-hover:scale-110 transition-all" />
                </div>
                <span className="text-gray-700 dark:text-gray-300 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors duration-200">
                  {row.original.phone}
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Call {row.original.name}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center text-sm group cursor-pointer">
                <div className="p-1.5 bg-blue-100 dark:bg-blue-900/40 rounded-full mr-2 group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
                  <Mail className="h-3 w-3 text-blue-600 dark:text-blue-400 group-hover:text-blue-700 group-hover:scale-110 transition-all" />
                </div>
                <span className="text-gray-700 dark:text-gray-300 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors duration-200">
                  {row.original.email}
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Email {row.original.name}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    ),
  },

  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <Button 
        variant="ghost" 
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} 
        className="group hover:bg-purple-50 dark:hover:bg-purple-900/30 hover:text-purple-700 dark:hover:text-purple-300 transition-all duration-300 rounded-lg"
      >
        <Clock className="mr-2 h-4 w-4 text-purple-600 group-hover:scale-110 transition-transform" />
        Registration Date
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-500 group-hover:text-purple-600 group-hover:rotate-180 transition-all duration-500" />
      </Button>
    ),
    cell: ({ row }) => {
      const { createdAt } = row.original;
      if (!createdAt) return <span className="text-gray-400 italic">Not Available</span>;

      return (
        <div className="text-gray-700 dark:text-gray-300 bg-purple-50/50 dark:bg-purple-900/20 p-2 rounded-md hover:bg-purple-100 dark:hover:bg-purple-800/30 transition-all duration-300">
          {format(new Date(createdAt), "MMMM d, yyyy - hh:mm a")}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: ({ column }) => (
      <div className="font-semibold text-gray-700 dark:text-gray-300">
        Actions
      </div>
    ),
    cell: ({ row }) => {
      const admin = row.original;

      return (
        <div className="flex items-center space-x-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link 
                  href={`/dashboard/admin/user/admin/profile/${admin.id}`} 
                  className="p-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/40 rounded-full transition-all duration-200"
                >
                  <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>View Profile</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link 
                  href={`/dashboard/admin/user/admin/edit/${admin.id}`} 
                  className="p-2 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-800/40 rounded-full transition-all duration-200"
                >
                  <Pencil className="h-4 w-4 text-green-600 dark:text-green-400" />
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>Edit Details</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <DeleteAlertDialog 
            id={admin.id}
            type="admin"
            route="admin/users/admin"
            variant="icon"
            size="icon"
            className="p-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/40 rounded-full transition-all duration-200"
            tooltipText="This will delete this user admin. Anything associated with this type may become invalid." 
          />
        </div>
      );
    },
  },
];
