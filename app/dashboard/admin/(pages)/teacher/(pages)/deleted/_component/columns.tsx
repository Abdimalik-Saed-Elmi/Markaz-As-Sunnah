import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Building, Eye, House, Mail, MailIcon, MoreHorizontal, Pencil, PhoneCall, Settings, Shield, Ship, UserCheck2, UserCircle2Icon} from "lucide-react";
import { FaFlag } from "react-icons/fa";
import RestoreAlertDialog from "@/app/dashboard/admin/_components/RestoreDeleted";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Link from "next/link";


interface Admin {
  id: string
  no: number
  name: string
  email: string
  phone: string
  isConsignee: boolean
  isShipper: boolean
  cities: {
    id: string
    name: string
  }
  countries: {
    id: string
    name: string
  }
  deletedBy: string
}

export const columns: ColumnDef<Admin>[] = [
   {
     accessorKey: "name",
     header: ({ column }) => (
       <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="hover:bg-gray-100 transition-all duration-300">
         <UserCheck2 className="mr-2 h-4 w-4 text-blue-600" />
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
     id: "roles",
     header: "Admin Roles",
     cell: ({ row }) => (
       <div className="flex gap-2">
         {row.original.isConsignee && (
           <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium flex items-center">
             <House className="mr-1 h-3 w-3" />
             Consignee
           </span>
         )}
         {row.original.isShipper && (
           <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-medium flex items-center">
             <Ship className="mr-1 h-3 w-3" />
             Shipper
           </span>
         )}
       </div>
     ),
   },
 
   {
     accessorKey: "location",
     header: "Location",
     cell: ({ row }) => {
       const city = row.original.cities?.name || "N/A";
       const country = row.original.countries?.name || "N/A";
       return (
         <div className="flex items-center space-x-2 text-gray-700">
           <Building className="h-4 w-4 text-gray-500" />
           <span>{city}, {country}</span>
         </div>
       );
     },
   },
  {
    accessorKey: "deletedBy",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="hover:bg-gray-100 transition-colors duration-200"
      >
        <Ship className="mr-2 h-4 w-4" />
        Deleted by
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-500" />
      </Button>
    ),
    cell: ({ row }) => {
      const deletedBy = row.original.deletedBy;
      return <div className="text-gray-600">{deletedBy}</div>;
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
            <Link href={`/dashboard/admin/admin/profile/${admin.id}`} className="flex items-center space-x-2 px-3 py-2">
              <UserCircle2Icon className="h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
          
          <DropdownMenuItem asChild>
            {/* Delete Button inside the Dropdown */}
            <RestoreAlertDialog id={admin.id} type="admin" />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
},
]  