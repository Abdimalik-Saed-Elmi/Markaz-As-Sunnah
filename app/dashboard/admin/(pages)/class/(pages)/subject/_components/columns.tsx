import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";

interface Subject {
  id: string;
  subjectName: string;
  subjectCode: string;
  curriculum: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export const columns: ColumnDef<Subject>[] = [
  {
    accessorKey: "subjectName",
    header: "Subject Name",
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.subjectName}</div>
      </div>
    ),
  },
  {
    accessorKey: "subjectCode",
    header: "Subject Code",
    cell: ({ row }) => (
      <div className="flex items-center text-xs">
        <BookOpen className="h-3 w-3 mr-1.5 text-muted-foreground" />
        <span>{row.original.subjectCode}</span>
      </div>
    ),
  },
  {
    accessorKey: "curriculum",
    header: "Curriculum",
    cell: ({ row }) => (
      <div className="text-xs">
        {row.original.curriculum}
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
      const subject = row.original;
      return (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/subject/profile/${subject.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <span>View Subject</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/subject/edit/${subject.id}`}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <span>Edit Subject</span>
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
                  onClick={() => console.log("Delete", subject.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <span>Delete Subject</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
