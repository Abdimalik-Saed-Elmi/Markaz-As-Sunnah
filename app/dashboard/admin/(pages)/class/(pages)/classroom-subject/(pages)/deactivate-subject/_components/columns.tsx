import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, BookOpen, Calendar, User, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "react-hot-toast";

interface Subject {
  id: string;
  subjectName: string;
  subjectCode?: string;
  curriculum?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface Grade {
  id: string;
  gradeName: string;
}

interface Classroom {
  id: string;
  className: string;
  academicYear: string;
  gradeId: string;
  grade?: Grade; // Making it optional since it might not always be populated
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: Date | string;
  gender?: string;
  address?: string;
  phone?: string;
  email?: string;
  employmentType?: string;
  hireDate?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface ClassroomSubject {
  id: string;
  subjectId: string;
  classroomId: string;
  teacherId: string;
  subject: Subject;
  classroom: Classroom;
  teacher: Teacher;
  schedule?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export const columns: ColumnDef<ClassroomSubject>[] = [
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.subject.subjectName}</div>
        {row.original.subject.subjectCode && (
          <div className="text-xs text-muted-foreground">{row.original.subject.subjectCode}</div>
        )}
      </div>
    ),
  },
  {
    accessorKey: "classroom",
    header: "Classroom",
    cell: ({ row }) => (
      <div className="text-xs">
        <div className="flex items-center">
          <BookOpen className="h-3 w-3 mr-1.5 text-muted-foreground" />
          <span>{row.original.classroom.grade?.gradeName} - {row.original.classroom.className}</span>
        </div>
        <div className="text-muted-foreground mt-1">
          {row.original.classroom.academicYear}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "teacher",
    header: "Teacher",
    cell: ({ row }) => (
      <div className="flex items-center text-xs">
        <User className="h-3 w-3 mr-1.5 text-muted-foreground" />
        <span>{row.original.teacher.firstName} {row.original.teacher.lastName}</span>
      </div>
    ),
  },
  {
    accessorKey: "schedule",
    header: "Schedule",
    cell: ({ row }) => (
      <div className="flex items-center text-xs">
        <Calendar className="h-3 w-3 mr-1.5 text-muted-foreground" />
        <span>{row.original.schedule || "Not scheduled"}</span>
      </div>
    ),
  },
  {
    accessorKey: "dates",
    header: "Created/Updated",
    cell: ({ row }) => (
      <div className="space-y-1 text-xs">
        <div>
          Created: {format(new Date(row.original.createdAt), "MMM d, yyyy")}
        </div>
        <div>
          Updated: {format(new Date(row.original.updatedAt), "MMM d, yyyy")}
        </div>
      </div>
    ),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const classroomSubject = row.original;
      const queryClient = useQueryClient();
      
      const handleDeactivate = async () => {
        try {
          await axios.patch(`/api/admin/class/classroom-subject/deactivate-subject/${classroomSubject.id}`, {
            status: "INACTIVE"
          });

          toast.success("Classroom Subject deactivated successfully");
          queryClient.invalidateQueries({ queryKey: ["deactivate-subject"] });
          // You might want to refresh the data here
        } catch (error) {
          toast.error("Failed to deactivate classroom");
          console.error(error);
        }
      };
      return (
        <div className="flex items-center gap-1">
    <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-orange-600 hover:bg-orange-50 transition-colors rounded-full"
                  onClick={handleDeactivate}
                >
                  <Power className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-orange-600 text-white border-0">
                <span>Deactivate Classroom</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/classroom-subject/profile/${classroomSubject.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Subject Assignment</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/classroom-subject/edit/${classroomSubject.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <span>Edit Subject Assignment</span>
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
                  onClick={() => console.log("Delete", classroomSubject.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <span>Delete Subject Assignment</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];