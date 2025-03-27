import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Mail, Phone, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";

interface Student {
  id: string;
  studentId: string;
  firstName: String;
  lastName: String;
  dateOfBirth: Date;
  gender: String;
  address: String;
  phone: String | null;
  email: String | null;
  admissionDate: Date;
}

export const columns: ColumnDef<Student>[] = [

  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.firstName} {row.original.lastName}</div>
        <div className="text-xs text-muted-foreground mt-0.5">ID: {row.original.studentId}</div>
      </div>
    ),
  },
  {
    accessorKey: "contact",
    header: "Contact",
    cell: ({ row }) => (
      <div className="space-y-1">
        {row.original.phone && (
          <div className="flex items-center text-xs">
            <Phone className="h-3 w-3 mr-1.5 text-muted-foreground" />
            <span className="hover:underline">{row.original.phone}</span>
          </div>
        )}
        {row.original.email && (
          <div className="flex items-center text-xs">
            <Mail className="h-3 w-3 mr-1.5 text-muted-foreground" />
            <span className="hover:underline">{row.original.email}</span>
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: "details",
    header: "Details",
    cell: ({ row }) => (
      <div className="space-y-1 text-xs">
        <div>Gender: {row.original.gender}</div>
        <div className="flex items-center">
          <CalendarDays className="h-3 w-3 mr-1.5 text-muted-foreground" />
          {format(new Date(row.original.admissionDate), "MMM d, yyyy")}
        </div>
      </div>
    ),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const student = row.original;
      return (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/student/profile/${student.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Profile</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/student/edit/${student.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <span>Edit Student</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                  onClick={() => console.log("Delete", student.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <span>Delete Student</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
