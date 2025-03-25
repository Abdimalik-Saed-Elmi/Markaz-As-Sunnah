import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { exportToExcel } from "@/lib/exportToExcel";

interface ExportButtonProps {
  data: any[];
  fileName: string;
  sheetName: string;
  columns: { accessorKey?: string; header?: string }[];
}

const ExportButton: React.FC<ExportButtonProps> = ({ data, fileName, sheetName, columns }) => {
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Export as Excel</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuCheckboxItem
          checked={selectedColumns.length === 0}
          onCheckedChange={() => setSelectedColumns([])}
        >
          Export All Columns
        </DropdownMenuCheckboxItem>
        {columns.map(column => (
          column.accessorKey && (
            <DropdownMenuCheckboxItem
              key={column.accessorKey}
              checked={selectedColumns.includes(column.accessorKey)}
              onCheckedChange={(checked) => {
                setSelectedColumns(prev =>
                  checked
                    ? [...prev, column.accessorKey as string]
                    : prev.filter(c => c !== column.accessorKey)
                );
              }}
            >
              {column.header || column.accessorKey}
            </DropdownMenuCheckboxItem>
          )
        ))}
        <Button
          className="w-full mt-2"
          onClick={() =>
            exportToExcel(
              data,
              fileName,
              sheetName,
              selectedColumns.length ? selectedColumns : undefined
            )
          }
        >
          Download Excel
        </Button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ExportButton;
