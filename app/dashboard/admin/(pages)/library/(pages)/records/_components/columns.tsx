import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Eye, MoreHorizontal, CheckCircle, AlertTriangle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface BorrowedBook {
  id: string;
  book: {
    id: string;
    title: string;
    author: string;
    isbn: string;
  };
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    email: string;
  };
  borrowedAt: Date;
  dueDate: Date;
  returnedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const columns: ColumnDef<BorrowedBook>[] = [
  {
    accessorKey: "book.title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Book Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const book = row.original.book;
      return (
        <div className="font-medium text-gray-900 max-w-[200px] truncate" title={book.title}>
          {book.title}
        </div>
      );
    },
  },
  {
    accessorKey: "book.author",
    header: "Author",
    cell: ({ row }) => {
      const book = row.original.book;
      return (
        <div className="text-gray-700 max-w-[150px] truncate" title={book.author}>
          {book.author}
        </div>
      );
    },
  },
  {
    accessorKey: "student.firstName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Student
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const student = row.original.student;
      return (
        <div className="text-gray-700">
          <div className="font-medium">{student.firstName} {student.lastName}</div>
          <div className="text-sm text-gray-500">{student.studentId}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "borrowedAt",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Borrowed Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = row.getValue("borrowedAt") as Date;
      return (
        <div className="text-gray-600 text-sm">
          {format(new Date(date), "MMM dd, yyyy")}
        </div>
      );
    },
  },
  {
    accessorKey: "dueDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Due Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const dueDate = row.getValue("dueDate") as Date;
      const returnedAt = row.original.returnedAt;
      const isOverdue = !returnedAt && new Date(dueDate) < new Date();
      
      return (
        <div className="flex items-center gap-2">
          <div className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
            {format(new Date(dueDate), "MMM dd, yyyy")}
          </div>
          {isOverdue && <AlertTriangle className="h-4 w-4 text-red-500" />}
        </div>
      );
    },
  },
  {
    id: "returnStatus",
    accessorKey: "returnedAt",
    header: "Status",
    cell: ({ row }) => {
      const returnedAt = row.original.returnedAt;
      const dueDate = row.original.dueDate;
      
      if (returnedAt) {
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Returned
          </Badge>
        );
      }
      
      const isOverdue = new Date(dueDate) < new Date();
      if (isOverdue) {
        return (
          <Badge variant="destructive">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Overdue
          </Badge>
        );
      }
      
      return (
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Active
        </Badge>
      );
    },
  },
  {
    id: "returnedAtDate",
    accessorKey: "returnedAt",
    header: "Return Date",
    cell: ({ row }) => {
      const returnedAt = row.original.returnedAt;
      if (!returnedAt) {
        return <div className="text-gray-400 text-sm">-</div>;
      }
      return (
        <div className="text-gray-600 text-sm">
          {format(new Date(returnedAt), "MMM dd, yyyy")}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: ({ column }) => (
      <div className="font-semibold text-gray-700">
        Actions
      </div>
    ),
    cell: ({ row }) => {
      const borrowedBook = row.original;
      const isReturned = !!borrowedBook.returnedAt;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-gray-50">
              <MoreHorizontal className="h-4 w-4 text-gray-600" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link 
                href={`/dashboard/admin/library/records/${borrowedBook.id}`} 
                className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50"
              >
                <Eye className="h-4 w-4 text-blue-700" />
                <span>View Details</span>
              </Link>
            </DropdownMenuItem>
            {!isReturned && (
              <DropdownMenuItem asChild>
                <Link 
                  href={`/dashboard/admin/library/return/${borrowedBook.id}`} 
                  className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50"
                >
                  <CheckCircle className="h-4 w-4 text-green-700" />
                  <span>Return Book</span>
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
]; 