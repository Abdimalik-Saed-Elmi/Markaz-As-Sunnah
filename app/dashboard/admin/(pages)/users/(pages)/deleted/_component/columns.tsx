import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Building, Mail, Settings, Shield, Ship, User} from "lucide-react";
import { FaFlag } from "react-icons/fa";
import RestoreAlertDialog from "@/app/dashboard/admin/_components/RestoreDeleted";

interface Users {
  id: string;
  no: number;
  name: string;
  email: string;
  role: string;
  password: string;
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
    id: "actions",
    header: () => (
      <div className="flex items-center">
        <Settings className="mr-2 h-4 w-4" />
        Actions
      </div>
    ),
    cell: ({ row }) => {
      const user = row.original;

      return (
        <div className="flex items-center space-x-2">
          <RestoreAlertDialog id={user.id} type="users" />
        </div>
      );
    },
  },
];
