import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";

interface ExamType {
  id: string;
  name: string;
  description?: string | null;
  weight?: number | null;
  exams: { id: string }[];
  createdAt: Date;
  updatedAt: Date;
}

export const columns: ColumnDef<ExamType>[] = [
  {
    accessorKey: "name",
    header: "Exam Type Name",
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.name}</div>
      </div>
    ),
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <div className="text-sm">
        {row.original.description || "N/A"}
      </div>
    ),
  },
  {
    accessorKey: "exams",
    header: "Exams",
    cell: ({ row }) => (
      <div className="flex items-center text-xs">
        <ListFilter className="h-3 w-3 mr-1.5 text-muted-foreground" />
        <span>{row.original.exams?.length || 0} exams</span>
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
      const examType = row.original;
      return (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/academic/exam-type/profile/${examType.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Exam Type</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/academic/exam-type/edit/${examType.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <span>Edit Exam Type</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DeleteAlertDialog
                  id={examType.id}
                  type="exam-types"
                  route="admin/academic/exam-type"
                  variant="icon"
                  size="icon"
                  className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                  tooltipText="This will delete this exam type. Any exams associated with this type may become invalid."
                />
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <span>Delete Exam Type</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
