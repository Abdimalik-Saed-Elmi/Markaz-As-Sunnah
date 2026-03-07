import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Calendar, BookOpen, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";

// Define interfaces
interface ExamType {
  id: string;
  name: string;
  description: string | null;
  weight: number | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface Grade {
  id: string;
  gradeName: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface Classroom {
  id: string;
  className: string;
  gradeId: string;
  academicYear: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  grade?: Grade;
}

interface Subject {
  id: string;
  subjectName: string;
  subjectCode?: string;
  curriculum?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface ClassroomSubject {
  id: string;
  subjectId: string;
  classroomId: string;
  teacherId: string;
  schedule?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  subject?: Subject;
}

interface ExamSubject {
  id: string;
  examClassroomId: string;
  classroomSubjectId: string;
  maxScore: number;
  passingScore: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  classroomSubject?: ClassroomSubject;
}

interface ExamClassroom {
  id: string;
  examId: string;
  classroomId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  classroom?: Classroom;
  subjects?: ExamSubject[];
}

interface Exam {
  id: string;
  name: string;
  description: string;
  examTypeId: string;
  startDate: Date | string;
  endDate: Date | string;
  status: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  examType?: ExamType;
  classrooms?: ExamClassroom[];
}

export const columns: ColumnDef<Exam>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        className="data-[state=checked]:animate-pulse"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="data-[state=checked]:animate-pulse"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Exam Name",
    cell: ({ row }) => (
      <div className="font-medium bg-gradient-to-r from-primary/80 to-primary bg-clip-text text-transparent hover:scale-105 transition-transform">
        {row.original.name}
      </div>
    ),
  },
  {
    accessorKey: "examType",
    header: "Type",
    cell: ({ row }) => (
      <div className="text-xs capitalize font-semibold px-2 py-1 bg-primary/10 rounded-md inline-block">
        {row.original.examType?.name || "N/A"}
      </div>
    ),
  },
  {
    accessorKey: "dateRange",
    header: "Date Range",
    cell: ({ row }) => (
      <div className="flex items-center text-xs group">
        <Calendar className="h-3 w-3 mr-1.5 text-primary group-hover:rotate-12 transition-transform duration-300" />
        <div className="bg-slate-50 dark:bg-slate-800 p-1.5 rounded-md shadow-sm">
          <div>{format(new Date(row.original.startDate), "MMM d, yyyy")}</div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <div className="h-0.5 w-0.5 rounded-full bg-primary"></div>
            <div className="h-0.5 w-0.5 rounded-full bg-primary"></div>
            <div className="h-0.5 w-0.5 rounded-full bg-primary"></div>
          </div>
          <div>{format(new Date(row.original.endDate), "MMM d, yyyy")}</div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const statusConfig = {
        DRAFT: {
          color: "bg-yellow-100 text-yellow-800 border-yellow-300",
          icon: "⚙️"
        },
        PUBLISHED: {
          color: "bg-green-100 text-green-800 border-green-300",
          icon: "✅"
        },
        COMPLETED: {
          color: "bg-blue-100 text-blue-800 border-blue-300",
          icon: "🏁"
        },
        CANCELLED: {
          color: "bg-red-100 text-red-800 border-red-300",
          icon: "❌"
        }
      }[status] || { color: "bg-gray-100 text-gray-800 border-gray-300", icon: "❓" };

      return (
        <Badge className={`${statusConfig.color} rounded-full font-medium text-xs px-3 py-1 shadow-sm border hover:scale-105 transition-transform`}>
          <span className="mr-1">{statusConfig.icon}</span>
          {status.toLowerCase()}
        </Badge>
      );
    },
  },
  {
    accessorKey: "classrooms",
    header: "Classrooms",
    cell: ({ row }) => {
      const classrooms = row.original.classrooms || [];
      return (
        <div className="space-y-1 text-xs group">
          <div className="flex items-center bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-t-md">
            <BookOpen className="h-3 w-3 mr-1.5 text-primary group-hover:scale-110 transition-transform" />
            <span className="font-semibold">{classrooms.length} class(es)</span>
          </div>
          {classrooms.length > 0 && (
            <div className="text-muted-foreground bg-slate-50/50 dark:bg-slate-800/50 px-2 py-1 rounded-b-md border-t border-dashed border-primary/20">
              {classrooms.slice(0, 2).map((cl) => (
                <div key={cl.id} className="flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary/60"></div>
                  <span>{cl.classroom?.grade?.gradeName} - {cl.classroom?.className}</span>
                </div>
              ))}
              {classrooms.length > 2 && (
                <div className="mt-1 text-[10px] font-medium text-primary">
                  + {classrooms.length - 2} more
                </div>
              )}
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "dates",
    header: "Created",
    cell: ({ row }) => (
      <div className="flex items-center text-xs group bg-slate-50/50 dark:bg-slate-800/50 px-2 py-1 rounded-md">
        <Clock className="h-3 w-3 mr-1.5 text-primary group-hover:rotate-12 transition-transform duration-300" />
        <span>{format(new Date(row.original.createdAt), "MMM d, yyyy")}</span>
      </div>
    ),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const exam = row.original;
      return (
        <div className="flex items-center gap-1 bg-slate-50/50 dark:bg-slate-800/50 rounded-full p-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/academic/exam/profile/${exam.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-100 hover:scale-110 transition-all rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0 rounded-xl shadow-lg animate-in zoom-in-50 duration-300">
                <span>View Exam Details</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/academic/exam/edit/${exam.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-100 hover:scale-110 transition-all rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0 rounded-xl shadow-lg animate-in zoom-in-50 duration-300">
                <span>Edit Exam Configuration</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DeleteAlertDialog
                  id={exam.id}
                  type="exams"
                  route="admin/academic/exam"
                  variant="icon"
                  size="icon"
                  className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                  tooltipText="This will remove this exam from the system. Associated classrooms may be affected."
                />
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0 rounded-xl shadow-lg animate-in zoom-in-50 duration-300">
                <span>Delete Exam Permanently</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];