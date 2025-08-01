import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Mail, Phone, CalendarDays, UserCircle, Shield, Lock, AlertCircle, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Updated interface to match actual data structure
interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  phone: string | null;
  email: string | null;
  employmentType: string;
  hireDate: string;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: string;
  email: string;
  image: string | null;
  role: 'admin' | 'teacher' | 'financier' | 'parent';
  createdAt: string;
  updatedAt: string;
  resetToken: string | null;
  resetTokenExpiry: string | null;
  failedAttempts: number;
  lockoutUntil: string | null;
  teacherId: string | null;
  studentId: string | null;
  adminId: string | null;
  parentId: string | null;
  financierId: string | null;
  teacher: Teacher | null;
}

// Helper function for safe date formatting
const formatDate = (dateString: string | null | undefined) => {
  if (!dateString) return "N/A";
  
  try {
    const date = new Date(dateString);
    
    // Check if the date is valid
    if (isNaN(date.getTime())) {
      return "Invalid date";
    }
    
    return format(date, "MMM d, yyyy");
  } catch (error) {
    return "Invalid date";
  }
};

export const columns: ColumnDef<User>[] = [
  {
    accessorKey: "name",
    header: "Teacher",
    cell: ({ row }) => {
      const teacher = row.original.teacher;
      if (!teacher) return null;

      return (
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10 border-2 border-blue-100 ring-2 ring-blue-50 shadow-sm">
            <AvatarImage src={row.original.image || undefined} />
            <AvatarFallback className="bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 font-medium">
              {teacher.firstName?.charAt(0) || ''}{teacher.lastName?.charAt(0) || ''}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <p className="font-medium text-sm text-gray-800">{teacher.firstName || ''} {teacher.lastName || ''}</p>
              <Badge variant="outline" className="text-xs font-normal bg-blue-50/50 text-blue-600 border-blue-200">
                ID: {teacher.id?.substring(0, 8) || 'N/A'}
              </Badge>
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <UserCircle className="h-3 w-3 mr-1" />
              <span className="capitalize">{row.original.role || 'Unknown'}</span>
              <span className="mx-1.5 text-gray-300">•</span>
                              <span className="capitalize text-emerald-600 font-medium">{teacher.employmentType || 'N/A'}</span>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "contact",
    header: "Contact Information",
    cell: ({ row }) => {
      const teacher = row.original.teacher;
      if (!teacher) return null;

      return (
        <div className="space-y-2.5">
          {teacher.phone && (
            <div className="flex items-center text-sm group">
              <div className="p-1.5 rounded-full bg-green-50 mr-2 group-hover:bg-green-100 transition-colors">
                <Phone className="h-3.5 w-3.5 text-green-600" />
              </div>
              <span className="text-gray-600 group-hover:text-green-600 transition-colors">{teacher.phone}</span>
            </div>
          )}
          {teacher.email && (
            <div className="flex items-center text-sm group">
              <div className="p-1.5 rounded-full bg-blue-50 mr-2 group-hover:bg-blue-100 transition-colors">
                <Mail className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <span className="text-gray-600 group-hover:text-blue-600 transition-colors">{teacher.email}</span>
            </div>
          )}
          {teacher.address && (
            <div className="flex items-center text-sm group">
              <div className="p-1.5 rounded-full bg-purple-50 mr-2 group-hover:bg-purple-100 transition-colors">
                <svg className="h-3.5 w-3.5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C7.582 2 4 5.582 4 10c0 4.418 8 12 8 12s8-7.582 8-12c0-4.418-3.582-8-8-8z" />
                </svg>
              </div>
              <span className="text-gray-600 group-hover:text-purple-600 transition-colors">{teacher.address}</span>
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
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-full bg-purple-50">
            <Shield className="h-3.5 w-3.5 text-purple-600" />
          </div>
          <span className="text-sm font-medium text-gray-800">{row.original.email}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className="bg-purple-50/50 text-purple-600 border-purple-200">
            {row.original.role ? (row.original.role.charAt(0).toUpperCase() + row.original.role.slice(1)) : 'Unknown'}
          </Badge>
          <Badge variant="outline" className="bg-blue-50/50 text-blue-600 border-blue-200">
            Joined: {formatDate(row.original.createdAt)}
          </Badge>
          {row.original.failedAttempts > 0 && (
            <Badge variant="outline" className="bg-amber-50/50 text-amber-600 border-amber-200">
              <AlertCircle className="h-3 w-3 mr-1" />
              {row.original.failedAttempts} failed attempts
            </Badge>
          )}
          {row.original.lockoutUntil && (
            <Badge variant="outline" className="bg-red-50/50 text-red-600 border-red-200">
              <Lock className="h-3 w-3 mr-1" />
              Locked
            </Badge>
          )}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "details",
    header: "Teacher Details",
    cell: ({ row }) => {
      const teacher = row.original.teacher;
      if (!teacher) return null;

      return (
        <div className="space-y-2.5">
          <div className="flex items-center">
            <div className="p-1.5 rounded-full bg-purple-50 mr-2">
              <UserCircle className="h-3.5 w-3.5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">{teacher.gender || 'N/A'}</span>
          </div>
          <div className="flex items-center">
            <div className="p-1.5 rounded-full bg-amber-50 mr-2">
              <CalendarDays className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <span className="text-sm text-gray-600">
              DoB: {formatDate(teacher.dateOfBirth)}
            </span>
          </div>
          <div className="flex items-center">
            <div className="p-1.5 rounded-full bg-emerald-50 mr-2">
              <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <span className="text-sm text-gray-600">
              Hired: {formatDate(teacher.hireDate)}
            </span>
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
      const teacher = user.teacher;
      if (!teacher) return null;

      return (
        <div className="flex items-center gap-2">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/teacher/user/profile/${user.id}`}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 text-blue-600 hover:bg-blue-50/80 transition-all duration-200 rounded-full hover:scale-110 shadow-sm"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 shadow-lg"
              >
                <span>View Profile</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/teacher/edit/${teacher.id}`}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 text-emerald-600 hover:bg-emerald-50/80 transition-all duration-200 rounded-full hover:scale-110 shadow-sm"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-emerald-600 to-green-600 text-white border-0 shadow-lg"
              >
                <span>Edit Teacher</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/teacher/user/edit/${user.id}`}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 text-amber-600 hover:bg-amber-50/80 transition-all duration-200 rounded-full hover:scale-110 shadow-sm"
                  >
                    <UserCircle className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white border-0 shadow-lg"
              >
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
                  className="h-9 w-9 text-red-600 hover:bg-red-50/80 transition-all duration-200 rounded-full hover:scale-110 shadow-sm"
                  onClick={() => console.log("Delete", teacher.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-red-600 to-rose-600 text-white border-0 shadow-lg"
              >
                <span>Delete Teacher</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
