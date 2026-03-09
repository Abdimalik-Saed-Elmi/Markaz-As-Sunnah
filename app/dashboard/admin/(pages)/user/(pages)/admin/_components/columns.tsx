import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Eye, Pencil, PhoneCall, Mail, User, Clock, Building2, MapPin, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { format } from "date-fns";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { InstitutionType } from "@prisma/client";

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  GLOBAL_SUPER_ADMIN: "Global Super Admin",
  BRANCH_ADMIN: "Institution Admin",
  branchAdmin: "Institution Admin",
  hr: "HR",
};
const INSTITUTION_LABELS: Record<string, string> = {
  AL_MEHRAH: "Al-Mehrah",
  MARKAZ_AS_SUNNAH: "Markaz As-Sunnah",
  AL_IXSAAN: "Al-Ixsaan",
};

interface AdminUser {
  id: string;
  role: string;
  institution?: InstitutionType | null;
  branch?: { id: string; name: string; type: string } | null;
}
interface Admin {
  id: string;
  name: string;
  phone: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  users: AdminUser[];
}

function getRoleLabel(role: string | undefined): string {
  return role ? ROLE_LABELS[role] ?? role : "—";
}
function getInstitutionLabel(institution: InstitutionType | undefined | null): string {
  return institution ? INSTITUTION_LABELS[institution] ?? institution : "—";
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
    accessorKey: "email",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="group hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-300 rounded-lg"
      >
        <Mail className="mr-2 h-4 w-4 text-blue-600" />
        Email
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-500" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-gray-700 dark:text-gray-300">{row.original.email}</span>
    ),
  },
  {
    accessorKey: "phone",
    header: () => (
      <div className="font-semibold text-gray-700 flex items-center gap-2">
        <PhoneCall className="h-4 w-4 text-green-600" />
        Phone
      </div>
    ),
    cell: ({ row }) => (
      <span className="text-gray-700 dark:text-gray-300">{row.original.phone}</span>
    ),
  },
  {
    id: "role",
    header: () => (
      <div className="font-semibold text-gray-700 flex items-center gap-2">
        <Shield className="h-4 w-4 text-amber-600" />
        Role
      </div>
    ),
    cell: ({ row }) => {
      const role = row.original.users?.[0]?.role;
      return (
        <span className="text-gray-700 dark:text-gray-300">
          {getRoleLabel(role)}
        </span>
      );
    },
  },
  {
    id: "institution",
    header: () => (
      <div className="font-semibold text-gray-700 flex items-center gap-2">
        <Building2 className="h-4 w-4 text-indigo-600" />
        Institution
      </div>
    ),
    cell: ({ row }) => {
      const institution = row.original.users?.[0]?.institution;
      return (
        <span className="text-gray-700 dark:text-gray-300">
          {getInstitutionLabel(institution)}
        </span>
      );
    },
  },
  {
    id: "branch",
    header: () => (
      <div className="font-semibold text-gray-700 flex items-center gap-2">
        <MapPin className="h-4 w-4 text-emerald-600" />
        Branch
      </div>
    ),
    cell: ({ row }) => {
      const branch = row.original.users?.[0]?.branch;
      return (
        <span className="text-gray-700 dark:text-gray-300">
          {branch?.name ?? "—"}
        </span>
      );
    },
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
