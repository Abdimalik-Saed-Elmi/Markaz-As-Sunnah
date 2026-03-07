import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Mail, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { BilingualText } from "@/app/dashboard/_components/BilingualText";
import { getT, t } from "@/lib/i18n/bilingual";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

interface Parent {
  id: string;
  firstName: String;
  lastName: String;
  phone: String;
  email: String | null;
  occupation: String | null;
}

export const columns: ColumnDef<Parent>[] = [
  {
    accessorKey: "name",
    header: () => <BilingualText {...getT("pages.name")} as="span" />,
    cell: ({ row }) => (
      <div className="font-medium">
        <div className="text-sm">{row.original.firstName} {row.original.lastName}</div>
        <div className="text-xs text-muted-foreground mt-0.5">ID: {row.original.id.slice(0, 8)}</div>
      </div>
    ),
  },
  {
    accessorKey: "contact",
    header: () => <BilingualText {...getT("pages.contact")} as="span" />,
    cell: ({ row }) => (
      <div className="space-y-1">
        <div className="flex items-center text-xs">
          <Phone className="h-3 w-3 mr-1.5 text-muted-foreground" />
          <span className="hover:underline">{row.original.phone}</span>
        </div>
        {row.original.email && (
          <div className="flex items-center text-xs">
            <Mail className="h-3 w-3 mr-1.5 text-muted-foreground" />
            <span className="hover:underline">{row.original.email}</span>
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: "occupation",
    header: () => <BilingualText {...getT("pages.occupation")} as="span" />,
    cell: ({ row }) => (
      <div className="text-sm">
        {row.original.occupation ? (
          <div className="flex items-center">
            <User className="h-3 w-3 mr-1.5 text-muted-foreground" />
            {row.original.occupation}
          </div>
        ) : (
          <span className="text-muted-foreground text-xs"><BilingualText {...t.common.notProvided} as="span" /></span>
        )}
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <BilingualText {...getT("pages.actions")} as="span" />,
    cell: ({ row }) => {
      const parent = row.original;
      return (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/admin/parent/profile/${parent.id}`}>
                  <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50 transition-colors rounded-full">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-blue-600 text-white border-0">
                <BilingualText {...getT("pages.viewProfile")} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/parent/edit/${parent.id}`)}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <BilingualText {...getT("pages.editParent")} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DeleteAlertDialog
                  id={parent.id}
                  type="parents"
                  route="admin/parent"
                  variant="icon"
                  size="icon"
                  className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                />
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <BilingualText {...t.pages.deleteParent} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
