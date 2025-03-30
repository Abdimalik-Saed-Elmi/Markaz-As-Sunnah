import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Mail, Phone, CalendarDays, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  phone: string | null;
  email: string | null;
  studentId: string;
  admissionDate: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: string;
  email: string;
  image: string | null;
  role: 'admin' | 'teacher' | 'student' | 'financier' | 'parent';
  createdAt: string;
  updatedAt: string;
  resetToken: string | null;
  resetTokenExpiry: string | null;
  failedAttempts: number;
  lockoutUntil: string | null;
  studentId: string | null;
  teacherId: string | null;
  adminId: string | null;
  parentId: string | null;
  financierId: string | null;
  student: Student | null;
}

export const columns: ColumnDef<User>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const student = row.original.student;
      if (!student) return null;

      return (
        <div className="font-medium">
          <div className="text-sm">{student.firstName} {student.lastName}</div>
          <div className="text-xs text-muted-foreground mt-0.5">ID: {student.studentId}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "contact",
    header: "Contact",
    cell: ({ row }) => {
      const student = row.original.student;
      if (!student) return null;

      return (
        <div className="space-y-1">
          {student.phone && (
            <div className="flex items-center text-xs">
              <Phone className="h-3 w-3 mr-1.5 text-muted-foreground" />
              <span className="hover:underline">{student.phone}</span>
            </div>
          )}
          {student.email && (
            <div className="flex items-center text-xs">
              <Mail className="h-3 w-3 mr-1.5 text-muted-foreground" />
              <span className="hover:underline">{student.email}</span>
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "userAccount",
    header: "User Account",
    cell: ({ row }) => (
      <div className="space-y-1">
        <div className="flex items-center text-xs">
          <UserCircle className="h-3 w-3 mr-1.5 text-muted-foreground" />
          <span>{row.original.email}</span>
        </div>
        <Badge variant="outline" className="text-xs">
          {row.original.role === 'student' ? "(Student)" : row.original.role}  Created: {format(new Date(row.original.createdAt), "MMM d, yyyy")}
        </Badge>
        <div className="text-xs text-muted-foreground">
         
        </div>
      </div>
    ),
  },
  {
    accessorKey: "details",
    header: "Details",
    cell: ({ row }) => {
      const student = row.original.student;
      if (!student) return null;

      return (
        <div className="space-y-1 text-xs">
          <div>Gender: {student.gender}</div>
          <div className="flex items-center">
            <CalendarDays className="h-3 w-3 mr-1.5 text-muted-foreground" />
            {format(new Date(student.admissionDate), "MMM d, yyyy")}
          </div>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const user = row.original;
      const student = user.student;
      if (!student) return null;

      return (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/student/user/profile/${user.id}`}>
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
                <Link href={`/dashboard/admin/student/user/edit/${user.id}`}>
                  <Button variant="ghost" size="icon" className="text-amber-600 hover:bg-amber-50 transition-colors rounded-full">
                    <UserCircle className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-purple-600 text-white border-0">
                <span>Edit User Account</span>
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
