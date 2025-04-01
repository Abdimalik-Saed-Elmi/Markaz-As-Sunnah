import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Calendar, BookOpen, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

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
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Exam Name",
    cell: ({ row }) => (
      <div className="font-medium">{row.original.name}</div>
    ),
  },
  {
    accessorKey: "examType",
    header: "Type",
    cell: ({ row }) => (
      <div className="text-xs capitalize">
        {row.original.examType?.name || "N/A"}
      </div>
    ),
  },
  {
    accessorKey: "dateRange",
    header: "Date Range",
    cell: ({ row }) => (
      <div className="flex items-center text-xs">
        <Calendar className="h-3 w-3 mr-1.5 text-muted-foreground" />
        <div>
          <div>{format(new Date(row.original.startDate), "MMM d, yyyy")}</div>
          <div>to {format(new Date(row.original.endDate), "MMM d, yyyy")}</div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const statusColor = {
        DRAFT: "bg-yellow-100 text-yellow-800",
        PUBLISHED: "bg-green-100 text-green-800",
        COMPLETED: "bg-blue-100 text-blue-800",
        CANCELLED: "bg-red-100 text-red-800",
      }[status] || "bg-gray-100 text-gray-800";
      
      return (
        <Badge className={`${statusColor} rounded-full font-normal text-xs px-2`}>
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
        <div className="space-y-1 text-xs">
          <div className="flex items-center">
            <BookOpen className="h-3 w-3 mr-1.5 text-muted-foreground" />
            <span>{classrooms.length} class(es)</span>
          </div>
          {classrooms.length > 0 && (
            <div className="text-muted-foreground ml-4.5">
              {classrooms.slice(0, 2).map((cl) => (
                <div key={cl.id}>
                  {cl.classroom?.grade?.gradeName} - {cl.classroom?.className}
                </div>
              ))}
              {classrooms.length > 2 && <div>+ {classrooms.length - 2} more</div>}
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
      <div className="flex items-center text-xs">
        <Clock className="h-3 w-3 mr-1.5 text-muted-foreground" />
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
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/academic/exam/profile/${exam.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Exam</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/academic/exam/edit/${exam.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <span>Edit Exam</span>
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
                  onClick={() => console.log("Delete", exam.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <span>Delete Exam</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];