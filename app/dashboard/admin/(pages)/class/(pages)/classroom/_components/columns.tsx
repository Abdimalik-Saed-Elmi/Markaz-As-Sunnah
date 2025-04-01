import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";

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
  grade: Grade;
}

export const columns: ColumnDef<Classroom>[] = [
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
    header: "Grade",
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
      return (
        <div className="flex items-center gap-1">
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
