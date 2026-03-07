import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Mail, Phone, CalendarDays, UserCircle, Shield, Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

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
    header: "Student",
    cell: ({ row }) => {
      const raw = row?.original;
      if (!raw || typeof raw !== "object") return <span className="text-muted-foreground">—</span>;
      const student = raw.student;
      if (!student) return <span className="text-muted-foreground">—</span>;
      const firstName = student.firstName != null ? String(student.firstName) : "";
      const lastName = student.lastName != null ? String(student.lastName) : "";
      const initials = (firstName.charAt(0) || "") + (lastName.charAt(0) || "") || "?";

      return (
        <div className="flex items-center space-x-3">
          <Avatar className="h-9 w-9 border-2 border-blue-100">
            <AvatarImage src={raw.image || undefined} />
            <AvatarFallback className="bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <p className="font-medium text-sm">{[firstName, lastName].filter(Boolean).join(" ") || "—"}</p>
              <Badge variant="outline" className="text-xs font-normal bg-blue-50/50 text-blue-600 border-blue-200">
                {student.studentId != null ? String(student.studentId) : "—"}
              </Badge>
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <UserCircle className="h-3 w-3 mr-1" />
              <span>Student</span>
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
      const raw = row?.original;
      if (!raw || typeof raw !== "object") return <span className="text-muted-foreground">—</span>;
      const student = raw.student;
      if (!student) return <span className="text-muted-foreground">—</span>;

      return (
        <div className="space-y-2">
          {student.phone && (
            <div className="flex items-center text-sm group">
              <div className="p-1.5 rounded-full bg-green-50 mr-2 group-hover:bg-green-100 transition-colors">
                <Phone className="h-3.5 w-3.5 text-green-600" />
              </div>
              <span className="text-gray-600 group-hover:text-green-600 transition-colors">{student.phone}</span>
            </div>
          )}
          {student.email && (
            <div className="flex items-center text-sm group">
              <div className="p-1.5 rounded-full bg-blue-50 mr-2 group-hover:bg-blue-100 transition-colors">
                <Mail className="h-3.5 w-3.5 text-blue-600" />
              </div>
              <span className="text-gray-600 group-hover:text-blue-600 transition-colors">{student.email}</span>
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "userAccount",
    header: "User Account",
    cell: ({ row }) => {
      const raw = row?.original;
      if (!raw || typeof raw !== "object") return <span className="text-muted-foreground">—</span>;
      const role = raw.role != null ? String(raw.role) : "";
      const roleDisplay = role ? role.charAt(0).toUpperCase() + role.slice(1) : "—";
      let createdAtStr = "—";
      if (raw.createdAt != null) {
        try {
          const d = new Date(raw.createdAt as string);
          createdAtStr = Number.isNaN(d.getTime()) ? "—" : format(d, "MMM d, yyyy");
        } catch {
          createdAtStr = "—";
        }
      }
      return (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-full bg-purple-50">
              <Shield className="h-3.5 w-3.5 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-800">{raw.email != null ? String(raw.email) : "—"}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline" className="bg-purple-50/50 text-purple-600 border-purple-200">
              {roleDisplay}
            </Badge>
            <Badge variant="outline" className="bg-blue-50/50 text-blue-600 border-blue-200">
              {createdAtStr}
            </Badge>
            {(raw.failedAttempts ?? 0) > 0 && (
              <Badge variant="outline" className="bg-amber-50/50 text-amber-600 border-amber-200">
                <AlertCircle className="h-3 w-3 mr-1" />
                {raw.failedAttempts} failed attempts
              </Badge>
            )}
            {raw.lockoutUntil && (
              <Badge variant="outline" className="bg-red-50/50 text-red-600 border-red-200">
                <Lock className="h-3 w-3 mr-1" />
                Locked
              </Badge>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "details",
    header: "Student Details",
    cell: ({ row }) => {
      const raw = row?.original;
      if (!raw || typeof raw !== "object") return <span className="text-muted-foreground">—</span>;
      const student = raw.student;
      if (!student) return <span className="text-muted-foreground">—</span>;
      const gender = student.gender != null ? String(student.gender) : "—";
      let dateStr = "—";
      if (student.admissionDate != null) {
        try {
          const d = new Date(student.admissionDate);
          dateStr = Number.isNaN(d.getTime()) ? "—" : format(d, "MMM d, yyyy");
        } catch {
          dateStr = "—";
        }
      }
      return (
        <div className="space-y-2">
          <div className="flex items-center">
            <div className="p-1.5 rounded-full bg-purple-50 mr-2">
              <UserCircle className="h-3.5 w-3.5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">{gender}</span>
          </div>
          <div className="flex items-center">
            <div className="p-1.5 rounded-full bg-amber-50 mr-2">
              <CalendarDays className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <span className="text-sm text-gray-600">{dateStr}</span>
          </div>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const user = row?.original;
      if (!user || typeof user !== "object") return null;
      const student = user.student;
      if (!student) return null;
      const institutionSlug = useInstitutionSlug();

      return (
        <div className="flex items-center gap-2">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/student/user/profile/${user.id}`)}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-blue-600 hover:bg-blue-50/50 transition-all duration-200 rounded-full hover:scale-110"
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
                <Link href={pathForAdminInstitution(institutionSlug, `/student/edit/${student.id}`)}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-emerald-600 hover:bg-emerald-50/50 transition-all duration-200 rounded-full hover:scale-110"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-emerald-600 to-green-600 text-white border-0 shadow-lg"
              >
                <span>Edit Student</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/student/user/edit/${user.id}`)}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-amber-600 hover:bg-amber-50/50 transition-all duration-200 rounded-full hover:scale-110"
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
                  className="h-8 w-8 text-red-600 hover:bg-red-50/50 transition-all duration-200 rounded-full hover:scale-110"
                  onClick={() => console.log("Delete", student.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-red-600 to-rose-600 text-white border-0 shadow-lg"
              >
                <span>Delete Student</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
