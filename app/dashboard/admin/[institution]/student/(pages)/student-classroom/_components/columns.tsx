import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Bookmark, GraduationCap, CalendarClock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

interface StudentClassroom {
  id: string;
  studentId: string;
  classroomId: string;
  enrolledAt: string;
  createdAt: string;
  updatedAt: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    dateOfBirth: string;
    gender: string;
    address: string;
    phone: string;
    email: string;
    admissionDate: string;
    parentId: string | null;
    createdAt: string;
    updatedAt: string;
  };
  classroom: {
    id: string;
    className: string;
    gradeId: string;
    academicYear: string;
    createdAt: string;
    updatedAt: string;
  };
}

export const columns: ColumnDef<StudentClassroom>[] = [
  {
    accessorKey: "student",
    header: () => <div className="text-sm font-semibold">Student Information</div>,
    cell: ({ row }) => {
      const raw = row?.original;
      if (!raw?.student) return <span className="text-muted-foreground">—</span>;
      const student = raw.student;
      const first = student.firstName != null ? String(student.firstName) : "";
      const last = student.lastName != null ? String(student.lastName) : "";
      const initials = (first.charAt(0) || "") + (last.charAt(0) || "") || "?";
      return (
        <div className="flex items-center gap-3 py-2">
          <Avatar className="h-10 w-10 border-2 border-primary/10 bg-gradient-to-br from-violet-500 to-indigo-700">
            <AvatarFallback className="text-black font-extrabold">{initials.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium text-sm">{[first, last].filter(Boolean).join(" ") || "—"}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <User className="h-3 w-3" />
              <span>ID: {student.studentId || "N/A"}</span>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "classroom",
    header: () => <div className="text-sm font-semibold">Classroom Details</div>,
    cell: ({ row }) => (
      <div className="space-y-2 py-2">
        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary hover:bg-primary/10 transition-colors px-3 py-1">
          <GraduationCap className="h-3.5 w-3.5 mr-1.5" />
          <span className="font-medium">{row.original.classroom.className}</span>
        </Badge>
        <div className="flex items-center text-xs text-muted-foreground">
          <Bookmark className="h-3 w-3 mr-1.5 text-amber-500" />
          <span className="font-medium">{row.original.classroom.academicYear}</span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "enrolledAt",
    header: () => <div className="text-sm font-semibold">Enrollment Date</div>,
    cell: ({ row }) => {
      const date = new Date(row.original.enrolledAt);
      const isRecent = (Date.now() - date.getTime()) < (30 * 24 * 60 * 60 * 1000); // 30 days
      
      return (
        <div className="py-2">
          <Badge variant={isRecent ? "secondary" : "outline"} className="transition-all">
            <CalendarClock className="h-3.5 w-3.5 mr-1.5" />
            {format(date, "MMM d, yyyy")}
          </Badge>
          {isRecent && (
            <div className="text-xs text-emerald-600 mt-1 font-medium">Recently enrolled</div>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="text-sm font-semibold text-right">Actions</div>,
    cell: ({ row }) => {
      const studentClassroom = row.original;
      const institutionSlug = useInstitutionSlug();
      return (
        <div className="flex items-center justify-end gap-2">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/student/student-classroom/view/${studentClassroom.id}`)}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition-all rounded-full relative overflow-hidden group">
                    <Eye className="h-4 w-4 z-10" />
                    <span className="absolute inset-0 bg-blue-100 scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100 rounded-full transition-all duration-300" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0 rounded-md shadow-lg">
                <span>View Details</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/student/student-classroom/edit/${studentClassroom.id}`)}>
                  <Button variant="ghost" size="icon" className="text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-all rounded-full relative overflow-hidden group">
                    <Pencil className="h-4 w-4 z-10" />
                    <span className="absolute inset-0 bg-emerald-100 scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100 rounded-full transition-all duration-300" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-emerald-600 text-white border-0 rounded-md shadow-lg">
                <span>Edit Enrollment</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DeleteAlertDialog
                  id={studentClassroom.id}
                  type="student-classroom"
                  route="admin/student/student-classroom"
                  variant="icon"
                  size="icon"
                  className="text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-all rounded-full relative overflow-hidden group"
                  tooltipText="This will remove the student from this classroom only."
                />
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-rose-600 text-white border-0 rounded-md shadow-lg">
                <span>Remove from Class</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
