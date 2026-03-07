import { ColumnDef } from "@tanstack/react-table";
import { 
  Eye, 
  Pencil, 
  Trash2, 
  BookOpen, 
  Power, 
  Calendar, 
  Clock, 
  GraduationCap, 
  Users, 
  CheckCircle2,
  XCircle,
  School
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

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
  status?: "ACTIVE" | "INACTIVE";
  createdAt: Date | string;
  updatedAt: Date | string;
  grade: Grade;
  AcademicPeriod: {
    id: string;
    term: string;
    academicYear: string;
    createdAt: Date | string;
    updatedAt: Date | string;
  };
  _count?: {
    students?: number;
  }
}

export const columns: ColumnDef<Classroom>[] = [
  {
    accessorKey: "className",
    header: "Class Name",
    cell: ({ row }) => {
      // Check if the class has a status
      const status = row.original.status || "ACTIVE";
      const isActive = status === "ACTIVE";
      
      return (
        <div className="font-medium">
          <div className="flex items-center space-x-2">
            <div className="bg-primary/10 p-2 rounded-full">
              <School className="h-4 w-4 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{row.original.className}</span>
                <Badge 
                  variant={isActive ? "default" : "outline"}
                  className={cn(
                    "text-xs",
                    isActive 
                      ? "bg-green-100 hover:bg-green-200 text-green-800 border-green-200" 
                      : "bg-gray-100 hover:bg-gray-200 text-gray-800 border-gray-200"
                  )}
                >
                  {isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                ID: {row.original.id.substring(0, 8)}
              </div>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "grade",
    header: "Branch",
    cell: ({ row }) => (
      <div className="flex items-center">
        <div className="w-full">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-3.5 w-3.5 text-blue-600" />
            <Badge 
              variant="outline" 
              className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200 font-medium"
            >
              {row.original.grade?.gradeName || "N/A"}
            </Badge>
          </div>
          <div className="text-xs text-muted-foreground ml-6 mt-1">
            {row.original._count?.students || 0} students
          </div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "AcademicPeriod",
    header: "Academic Period",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <div className="w-full">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-amber-600" />
            <Badge 
              variant="outline" 
              className="bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200"
            >
              {row.original.AcademicPeriod?.academicYear} ({row.original.AcademicPeriod?.term})
            </Badge>
          </div>
          <div className="flex items-center text-xs text-muted-foreground ml-6 mt-1">
            <Clock className="h-3 w-3 mr-1" />
            {row.original.AcademicPeriod?.academicYear || "N/A"}
          </div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "dates",
    header: "Details",
    cell: ({ row }) => (
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="font-medium text-muted-foreground">Created:</span> 
          <span>{format(new Date(row.original.createdAt), "MMM d, yyyy")}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <span className="font-medium text-muted-foreground">Updated:</span> 
          <span>{format(new Date(row.original.updatedAt), "MMM d, yyyy")}</span>
        </div>
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const classroom = row.original;
      const queryClient = useQueryClient();
      const isActive = classroom.status !== "INACTIVE";
      
      const handleStatusToggle = async () => {
        try {
          const newStatus = isActive ? "INACTIVE" : "ACTIVE";
          const actionText = isActive ? "deactivated" : "activated";
          
          await axios.patch(`/api/admin/class/classroom/deactivate-class/${classroom.id}`, {
            status: newStatus
          });

          toast.success(`Classroom ${actionText} successfully`);
          queryClient.invalidateQueries({ queryKey: ["classroom"] });
        } catch (error) {
          toast.error(`Failed to update classroom status`);
          console.error(error);
        }
      };
      
      return (
        <div className="flex items-center justify-end gap-2">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "transition-colors rounded-full h-8 w-8",
                    isActive 
                      ? "text-amber-600 hover:bg-amber-50" 
                      : "text-green-600 hover:bg-green-50"
                  )}
                  onClick={handleStatusToggle}
                >
                  {isActive ? (
                    <XCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className={cn(
                "text-white border-0",
                isActive ? "bg-amber-600" : "bg-green-600"
              )}>
                <span>{isActive ? "Deactivate" : "Activate"} Classroom</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/class/classroom/profile/${classroom.id}`)}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full h-8 w-8"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="left" className="bg-blue-600 text-white border-0">
                <span>View Details</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/class/classroom/edit/${classroom.id}`)}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-green-600 hover:bg-green-50 transition-colors rounded-full h-8 w-8"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="left" className="bg-green-600 text-white border-0">
                <span>Edit Classroom</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <DeleteAlertDialog
                    id={classroom.id}
                    type="classrooms"
                    route="admin/class/classroom"
                    variant="icon"
                    size="icon"
                    className="text-red-600 hover:bg-red-50 transition-colors rounded-full h-8 w-8"
                    tooltipText="This action will permanently remove the classroom and all associated student assignments."
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent side="left" className="bg-red-600 text-white border-0">
                <span>Delete Classroom</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
