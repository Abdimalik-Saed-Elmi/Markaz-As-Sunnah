import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, BookOpen, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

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
  status?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  grade: Grade;
}

export const columns: ColumnDef<Classroom>[] = [
  {
    accessorKey: "className",
    header: "Class Name",
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.className}</div>
      </div>
    ),
  },
  {
    accessorKey: "grade",
    header: "Branch",
    cell: ({ row }) => (
      <div className="flex items-center text-xs">
        <BookOpen className="h-3 w-3 mr-1.5 text-muted-foreground" />
        <span>{row.original.grade?.gradeName || "N/A"}</span>
      </div>
    ),
  },
  {
    accessorKey: "academicYear",
    header: "Academic Year",
    cell: ({ row }) => (
      <div className="text-xs">
        {row.original.academicYear}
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
      const classroom = row.original;
        const queryClient = useQueryClient();
      
      const handleDeactivate = async () => {
        try {
          await axios.patch(`/api/admin/class/classroom/inactive/${classroom.id}`, {
            status: "ACTIVE"
          });

          toast.success("Classroom Activated Successfully");
          queryClient.invalidateQueries({ queryKey: ["inactivate-classroom"] });
          queryClient.invalidateQueries({ queryKey: ["classroom"] });
          // You might want to refresh the data here
        } catch (error) {
          toast.error("Failed to deactivate classroom");
          console.error(error);
        }
      };
      
      return (
        <div className="flex items-center gap-1">
          {/* Existing buttons */}
          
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
                <span>Activate Classroom</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/classroom/profile/${classroom.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Classroom</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/classroom/edit/${classroom.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <span>Edit Classroom</span>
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
                  onClick={() => console.log("Delete", classroom.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <span>Delete Classroom</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
