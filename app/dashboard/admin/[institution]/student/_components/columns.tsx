import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Mail, Phone, CalendarDays, User2, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import DeleteAlertDialog from "@/app/dashboard/admin/_components/DeleteAlertDialog";
import { BilingualText } from "@/app/dashboard/_components/BilingualText";
import { getT, t } from "@/lib/i18n/bilingual";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

interface Student {
  id: string;
  studentId: string;
  firstName: String;
  lastName: String;
  dateOfBirth: Date;
  gender: String;
  address: String;
  phone: String | null;
  email: String | null;
  admissionDate: Date;
  profilePicture?: string | null;
}

export const columns: ColumnDef<Student>[] = [
  {
    accessorKey: "firstName",
    header: () => <BilingualText {...getT("pages.student")} as="span" />,
    cell: ({ row }) => {
      const raw = row?.original;
      if (!raw || typeof raw !== "object") return <span className="text-muted-foreground">—</span>;
      const firstName = raw.firstName != null ? String(raw.firstName) : "";
      const lastName = raw.lastName != null ? String(raw.lastName) : "";
      const initials = (firstName.charAt(0) || "") + (lastName.charAt(0) || "") || "?";
      return (
      <div className="flex items-center space-x-3">
        <Avatar className="h-9 w-9 border-2 border-blue-100">
          {raw.profilePicture ? (
            <img 
              src={raw.profilePicture} 
              alt={[firstName, lastName].filter(Boolean).join(" ") || "Student"} 
              className="h-full w-full object-cover"
            />
          ) : (
            <AvatarFallback className="bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600">
              {initials}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <p className="font-medium text-sm">{[firstName, lastName].filter(Boolean).join(" ") || (raw.studentId != null ? String(raw.studentId) : "") || "—"}</p>
            <Badge variant="outline" className="text-xs font-normal bg-blue-50/50 text-blue-600 border-blue-200">
              {raw.studentId != null ? String(raw.studentId) : "—"}
            </Badge>
          </div>
          <div className="flex items-center text-xs text-muted-foreground">
            <GraduationCap className="h-3 w-3 mr-1" />
            <BilingualText {...getT("pages.student")} as="span" />
          </div>
        </div>
      </div>
    );
    },
  },
  {
    accessorKey: "contact",
    header: () => <BilingualText {...getT("pages.contactInfo")} as="span" />,
    cell: ({ row }) => {
      const raw = row?.original;
      if (!raw || typeof raw !== "object") return <span className="text-muted-foreground">—</span>;
      return (
      <div className="space-y-2">
        {raw.phone && (
          <div className="flex items-center text-sm group">
            <div className="p-1.5 rounded-full bg-green-50 mr-2 group-hover:bg-green-100 transition-colors">
              <Phone className="h-3.5 w-3.5 text-green-600" />
            </div>
            <span className="text-gray-600 group-hover:text-green-600 transition-colors">{raw.phone}</span>
          </div>
        )}
        {raw.email && (
          <div className="flex items-center text-sm group">
            <div className="p-1.5 rounded-full bg-blue-50 mr-2 group-hover:bg-blue-100 transition-colors">
              <Mail className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <span className="text-gray-600 group-hover:text-blue-600 transition-colors">{raw.email}</span>
          </div>
        )}
      </div>
    );
    },
  },
  {
    accessorKey: "details",
    header: () => <BilingualText {...getT("pages.studentDetails")} as="span" />,
    cell: ({ row }) => {
      const raw = row?.original;
      if (!raw || typeof raw !== "object") return <span className="text-muted-foreground">—</span>;
      const gender = raw.gender != null ? String(raw.gender) : "—";
      const admissionDate = raw.admissionDate;
      const dateStr =
        admissionDate != null
          ? (() => {
              try {
                const d = new Date(admissionDate as Date);
                return Number.isNaN(d.getTime()) ? "—" : format(d, "MMM d, yyyy");
              } catch {
                return "—";
              }
            })()
          : "—";
      return (
        <div className="space-y-2">
          <div className="flex items-center">
            <div className="p-1.5 rounded-full bg-purple-50 mr-2">
              <User2 className="h-3.5 w-3.5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">{gender}</span>
          </div>
          <div className="flex items-center">
            <div className="p-1.5 rounded-full bg-amber-50 mr-2">
              <CalendarDays className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <span className="text-sm text-gray-600">{dateStr}</span>
          </div>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => <BilingualText {...getT("pages.actions")} as="span" />,
    cell: ({ row }) => {
      const student = row?.original;
      const institutionSlug = useInstitutionSlug();
      if (!student || typeof student !== "object") return null;
      return (
        <div className="flex items-center gap-2">
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/student/profile/${student.id}`)}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-blue-600 hover:bg-blue-50/50 transition-all duration-200 rounded-full hover:scale-110"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 shadow-lg"
              >
                <BilingualText {...getT("pages.viewProfile")} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={pathForAdminInstitution(institutionSlug, `/student/edit/${student.id}`)}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-emerald-600 hover:bg-emerald-50/50 transition-all duration-200 rounded-full hover:scale-110"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-emerald-600 to-green-600 text-white border-0 shadow-lg"
              >
                <BilingualText {...getT("pages.editStudent")} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DeleteAlertDialog
                  id={student.id}
                  type="student"
                  route="admin/student"
                  variant="icon"
                  size="icon"
                  className="h-8 w-8 text-red-600 hover:bg-red-50/50 transition-all duration-200 rounded-full hover:scale-110"
                  tooltipText={t.pages.deleteStudentTooltip.en}
                />
              </TooltipTrigger>
              <TooltipContent 
                side="bottom" 
                className="bg-gradient-to-r from-red-600 to-rose-600 text-white border-0 shadow-lg"
              >
                <BilingualText {...t.pages.deleteStudent} as="span" />
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
];
