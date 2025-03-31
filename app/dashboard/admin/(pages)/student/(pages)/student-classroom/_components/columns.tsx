import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Bookmark, GraduationCap, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";

// Updated interface to match the actual data structure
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
    header: "Student",
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.student.firstName} {row.original.student.lastName}</div>
        <div className="text-xs text-muted-foreground mt-0.5">ID: {row.original.student.studentId || "N/A"}</div>
      </div>
    ),
  },
  {
    accessorKey: "classroom",
    header: "Classroom",
    cell: ({ row }) => (
      <div className="space-y-1">
        <div className="flex items-center text-sm">
          <GraduationCap className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
          <span>{row.original.classroom.className}</span>
        </div>
        <div className="flex items-center text-xs text-muted-foreground">
          <Bookmark className="h-3 w-3 mr-1.5" />
          <span>{row.original.classroom.academicYear}</span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "enrolledAt",
    header: "Enrollment Date",
    cell: ({ row }) => (
      <div className="flex items-center text-sm">
        <CalendarClock className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
        {format(new Date(row.original.enrolledAt), "MMM d, yyyy")}
      </div>
    ),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const studentClassroom = row.original;
      return (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/student-classroom/view/${studentClassroom.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Details</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/student-classroom/edit/${studentClassroom.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <span>Edit Enrollment</span>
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
                  onClick={() => console.log("Delete", studentClassroom.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <span>Remove from Class</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
