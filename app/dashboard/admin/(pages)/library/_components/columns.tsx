import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Eye, MoreHorizontal, Pencil, BookOpen, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface Library {
  id: string;
  title: string;
  author: string;
  isbn: string;
  quantity: number;
  category?: string;
  availableQuantity: number;
  borrowedQuantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export const columns: ColumnDef<Library>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const title = row.getValue("title") as string;
      return (
        <div className="font-medium text-gray-900 max-w-[200px] truncate" title={title}>
          {title}
        </div>
      );
    },
  },
  {
    accessorKey: "author",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Author
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const author = row.getValue("author") as string;
      return (
        <div className="text-gray-700 max-w-[150px] truncate" title={author}>
          {author}
        </div>
      );
    },
  },
  {
    accessorKey: "isbn",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          ISBN
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const isbn = row.getValue("isbn") as string;
      return (
        <div className="font-mono text-sm text-gray-600">
          {isbn}
        </div>
      );
    },
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => {
      const category = row.getValue("category") as string;
      return (
        <div className="text-gray-600">
          {category || "General"}
        </div>
      );
    },
  },
  {
    accessorKey: "quantity",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Total Copies
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const quantity = row.getValue("quantity") as number;
      return (
        <div className="text-center font-medium">
          {quantity}
        </div>
      );
    },
  },
  {
    accessorKey: "availableQuantity",
    header: "Available",
    cell: ({ row }) => {
      const availableQuantity = row.getValue("availableQuantity") as number;
      const borrowedQuantity = (row.original?.borrowedQuantity ?? 0) as number;

      return (
        <div className="flex items-center gap-2">
          <div className="text-center font-medium">
            {availableQuantity}
          </div>
          {borrowedQuantity > 0 && (
            <Badge variant="secondary" className="text-xs">
              {borrowedQuantity} borrowed
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Added Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = row.getValue("createdAt") as Date;
      return (
        <div className="text-gray-600 text-sm">
          {format(new Date(date), "MMM dd, yyyy")}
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
      const book = row.original;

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
                href={`/dashboard/admin/library/profile/${book.id}`}
                className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50"
              >
                <Eye className="h-4 w-4 text-blue-700" />
                <span>View Details</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link
                href={`/dashboard/admin/library/edit/${book.id}`}
                className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50"
              >
                <Pencil className="h-4 w-4 text-blue-700" />
                <span>Edit Book</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link
                href={`/dashboard/admin/library/borrow?bookId=${book.id}`}
                className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50"
              >
                <BookOpen className="h-4 w-4 text-green-700" />
                <span>Borrow</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <DeleteAlertDialog
                id={book.id}
                type="library-books"
                route="admin/library"
                variant="icon"
                size="icon"
                className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                tooltipText="This will delete this book. Anything associated with this type may become invalid."
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
]; 