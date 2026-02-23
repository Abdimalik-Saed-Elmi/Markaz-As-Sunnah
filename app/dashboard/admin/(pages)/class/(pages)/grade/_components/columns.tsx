import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Eye, Pencil, Trash2, LayoutGrid, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Grade {
  id: string;
  gradeName: string;
  classrooms: { id: string }[];
  createdAt: Date;
  updatedAt: Date;
}

export const columns: ColumnDef<Grade>[] = [
  {
    accessorKey: "gradeName",
    header: ({ column }) => (
      <Button 
        variant="ghost" 
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} 
        className="group hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-300 rounded-lg"
      >
        <LayoutGrid className="mr-2 h-4 w-4 text-blue-600 group-hover:scale-125 transition-transform duration-300" />
        Branch Name
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-500 group-hover:text-blue-600 group-hover:rotate-180 transition-all duration-500" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="font-medium text-gray-800 dark:text-gray-200 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-300 bg-blue-50/50 dark:bg-blue-900/20 p-2.5 rounded-md hover:bg-blue-100/70 dark:hover:bg-blue-800/40 hover:scale-105 transform">
        {row.original.gradeName}
      </div>
    ),
  },
  {
    accessorKey: "classrooms",
    header: () => (
      <div className="font-semibold text-gray-700 dark:text-gray-300 flex items-center">
        <LayoutGrid className="h-4 w-4 mr-2 text-indigo-600 dark:text-indigo-400" />
        Classrooms
      </div>
    ),
    cell: ({ row }) => {
      const count = row.original.classrooms?.length || 0;
      const bgColorClass = count === 0 
        ? "bg-gray-100 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400" 
        : "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300";
      
      return (
        <div className="flex justify-center">
          <Badge variant="outline" className={cn(
            "px-3 py-1.5 transition-all duration-300 border-transparent hover:shadow-md",
            bgColorClass
          )}>
            <LayoutGrid className="h-3.5 w-3.5 mr-1.5" />
            <span className="font-medium">{count} classroom{count !== 1 ? 's' : ''}</span>
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: "dates",
    header: ({ column }) => (
      <Button 
        variant="ghost" 
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="group hover:bg-purple-50 dark:hover:bg-purple-900/30 hover:text-purple-700 dark:hover:text-purple-300 transition-all duration-300 rounded-lg"
      >
        <Calendar className="mr-2 h-4 w-4 text-purple-600 group-hover:scale-110 transition-transform" />
        Dates
        <ArrowUpDown className="ml-2 h-4 w-4 text-gray-500 group-hover:text-purple-600 group-hover:rotate-180 transition-all duration-500" />
      </Button>
    ),
    cell: ({ row }) => {
      const { createdAt, updatedAt } = row.original;
      
      return (
        <div className="space-y-2 p-2 bg-purple-50/50 dark:bg-purple-900/20 rounded-md hover:bg-purple-100/70 dark:hover:bg-purple-800/30 transition-all duration-300">
          <div className="flex items-center text-xs text-gray-700 dark:text-gray-300">
            <div className="p-1 bg-green-100 dark:bg-green-900/40 rounded-full mr-2">
              <Clock className="h-3 w-3 text-green-600 dark:text-green-400" />
            </div>
            Created: {format(new Date(createdAt), "MMMM d, yyyy")}
          </div>
          
          <div className="flex items-center text-xs text-gray-700 dark:text-gray-300">
            <div className="p-1 bg-amber-100 dark:bg-amber-900/40 rounded-full mr-2">
              <Clock className="h-3 w-3 text-amber-600 dark:text-amber-400" />
            </div>
            Updated: {format(new Date(updatedAt), "MMMM d, yyyy")}
          </div>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => (
      <div className="font-semibold text-gray-700 dark:text-gray-300">
        Actions
      </div>
    ),
    cell: ({ row }) => {
      const grade = row.original;
      return (
        <div className="flex items-center justify-center gap-2">
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/grade/profile/${grade.id}`}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-800/50 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-300 rounded-full hover:scale-110"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0 px-3 py-1.5 text-xs font-medium shadow-lg">
                <span>View Branch Details</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/class/grade/edit/${grade.id}`}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-800/50 hover:text-green-700 dark:hover:text-green-300 transition-all duration-300 rounded-full hover:scale-110"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0 px-3 py-1.5 text-xs font-medium shadow-lg">
                <span>Edit Branch Information</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DeleteAlertDialog
                  id={grade.id}
                  type="grades"
                  route="admin/class/grade"
                  variant="icon"
                  size="icon"
                  className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-800/50 hover:text-red-700 dark:hover:text-red-300 transition-all duration-300 rounded-full hover:scale-110"
                  tooltipText="This will remove this branch from the system. Associated classrooms may be affected."
                />
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0 px-3 py-1.5 text-xs font-medium shadow-lg">
                <span>Delete Branch</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
