import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Calendar, Users, FileText, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { format } from "date-fns";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface TeacherExam {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date | null;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  examType: {
    name: string;
  };
  academicPeriod: {
    academicYear: string;
    term: string;
  };
  totalStudents: number;
  gradedStudents: number;
  averageScore: number;
}

const getStatusBadge = (status: TeacherExam['status']) => {
  const styles = {
    DRAFT: "bg-gray-100 text-gray-800 border-gray-300",
    ACTIVE: "bg-green-100 text-green-800 border-green-300",
    COMPLETED: "bg-blue-100 text-blue-800 border-blue-300",
    CANCELLED: "bg-red-100 text-red-800 border-red-300",
  };

  return (
    <Badge variant="secondary" className={cn(
      "px-2.5 py-1 rounded-full text-xs font-medium border",
      styles[status]
    )}>
      {status}
    </Badge>
  );
};

export const columns: ColumnDef<TeacherExam>[] = [
  {
    accessorKey: "name",
    header: "Exam Name",
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.name || 'N/A'}</div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {row.original.examType?.name || 'N/A'}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "academicPeriod",
    header: "Academic Period",
    cell: ({ row }) => {
      const academicPeriod = row.original.academicPeriod;
      if (!academicPeriod) {
        return <div className="text-sm text-muted-foreground">N/A</div>;
      }
      
      return (
        <div className="text-sm">
          {academicPeriod.academicYear || 'N/A'} ({academicPeriod.term || 'N/A'})
        </div>
      );
    },
  },
  {
    accessorKey: "schedule",
    header: "Schedule",
    cell: ({ row }) => {
      try {
        const startDate = row.original.startDate ? new Date(row.original.startDate) : null;
        const endDate = row.original.endDate ? new Date(row.original.endDate) : null;
        
        if (!startDate || isNaN(startDate.getTime())) {
          return <div className="text-xs text-muted-foreground">Invalid date</div>;
        }
        
        return (
          <div className="text-xs space-y-1">
            <div className="flex items-center">
              <Calendar className="h-3 w-3 mr-1.5 text-muted-foreground" />
              <span>{format(startDate, "MMM d, yyyy")}</span>
            </div>
            {endDate && !isNaN(endDate.getTime()) && (
              <div className="text-muted-foreground">
                to {format(endDate, "MMM d, yyyy")}
              </div>
            )}
          </div>
        );
      } catch (error) {
        return <div className="text-xs text-muted-foreground">Invalid date</div>;
      }
    },
  },
  {
    accessorKey: "students",
    header: "Students",
    cell: ({ row }) => (
      <div className="text-sm">
        <div className="flex items-center">
          <Users className="h-3 w-3 mr-1.5 text-muted-foreground" />
          <span>{row.original.totalStudents || 0} enrolled</span>
        </div>
        {row.original.status === 'COMPLETED' && (
          <div className="text-xs text-muted-foreground mt-0.5">
            {row.original.gradedStudents || 0} graded
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: "performance",
    header: "Performance",
    cell: ({ row }) => {
      if (row.original.status !== 'COMPLETED') {
        return <span className="text-muted-foreground text-sm">-</span>;
      }
      
      return (
        <div className="text-sm">
          <div className="flex items-center">
            <TrendingUp className="h-3 w-3 mr-1.5 text-muted-foreground" />
            <span>{row.original.averageScore?.toFixed(1) || 0}% avg</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => getStatusBadge(row.original.status),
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
                <Link href={`/dashboard/teacher/exam/profile/${exam.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Exam Details</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/teacher/exam/edit/${exam.id}`}>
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

          {exam.status === 'COMPLETED' && (
            <TooltipProvider delayDuration={100}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href={`/dashboard/teacher/exam/grading/${exam.id}`}>
                    <Button variant="ghost" size="icon" className="text-purple-600 hover:bg-purple-50 transition-colors rounded-full">
                      <FileText className="h-4 w-4" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="bg-purple-600 text-white border-0">
                  <span>Grade Exam</span>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      );
    },
  },
]; 