import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { format } from "date-fns";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { BilingualText } from "@/app/dashboard/_components/BilingualText";
import { getT, t } from "@/lib/i18n/bilingual";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  employmentType: 'fullTime' | 'partTime' | 'substitute' | 'specialNeeds';
  hireDate: Date;
}

const typeLabelKeys = {
  fullTime: "pages.fullTimeLabel",
  partTime: "pages.partTimeLabel",
  substitute: "pages.substituteLabel",
  specialNeeds: "pages.specialNeedsLabel",
} as const;

const getEmploymentTypeBadge = (type: Teacher['employmentType']) => {
  const styles = {
    fullTime: "bg-green-100 text-green-800 border-green-300",
    partTime: "bg-blue-100 text-blue-800 border-blue-300",
    substitute: "bg-amber-100 text-amber-800 border-amber-300",
    specialNeeds: "bg-purple-100 text-purple-800 border-purple-300",
  };

  return (
    <span className={cn(
      "px-2.5 py-1 rounded-full text-xs font-medium border transition-all",
      styles[type]
    )}>
      <BilingualText {...getT(typeLabelKeys[type])} as="span" />
    </span>
  );
};

export const columns: ColumnDef<Teacher>[] = [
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
        <div className="flex items-center text-xs">
          <Mail className="h-3 w-3 mr-1.5 text-muted-foreground" />
          <span className="hover:underline">{row.original.email}</span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "employmentType",
    header: () => <BilingualText {...getT("pages.position")} as="span" />,
    cell: ({ row }) => getEmploymentTypeBadge(row.original.employmentType),
  },
  {
    accessorKey: "hireDate",
    header: () => <BilingualText {...getT("pages.hireDateShort")} as="span" />,
    cell: ({ row }) => {
      const date = new Date(row.original.hireDate);
      const formattedDate = format(date, "MMM d, yyyy");
      const yearsEmployed = Math.floor((Date.now() - date.getTime()) / (365 * 24 * 60 * 60 * 1000));
      const yearLabel = yearsEmployed === 1 ? t.pages.year : t.pages.years;
      return (
        <div className="text-xs">
          <div>{formattedDate}</div>
          <div className="text-muted-foreground mt-0.5">
            {yearsEmployed} <span className="inline-block"><BilingualText {...yearLabel} as="span" /></span>
          </div>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => <BilingualText {...getT("pages.actions")} as="span" />,
    cell: ({ row }) => {
      const teacher = row.original;
      const institutionSlug = useInstitutionSlug();
      return (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/teacher/profile/${teacher.id}`)}>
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
                <Link href={pathForAdminInstitution(institutionSlug, `/teacher/edit/${teacher.id}`)}>
                  <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-50 transition-colors rounded-full">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white border-0">
                <BilingualText {...getT("pages.editTeacher")} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DeleteAlertDialog
                  id={teacher.id}
                  type="teachers"
                  route="admin/teacher"
                  variant="icon"
                  size="icon"
                  className="text-red-600 hover:bg-red-50 transition-colors rounded-full"
                />
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-red-600 text-white border-0">
                <BilingualText {...t.pages.deleteTeacher} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
