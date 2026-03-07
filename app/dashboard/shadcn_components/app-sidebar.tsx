"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { LucideIcon, Users, Book, School, Calendar, ClipboardList, Library, GraduationCap, BookOpen, DollarSign, LineChart, UserIcon, UsersRound } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { TeamSwitcher } from "./team-switcher";
import { NavMain, type NavItem } from "./nav-main";
import { NavUser } from "./nav-user";
import { API } from "@/lib/config";
import { INSTITUTION_SLUGS, INSTITUTION_BRANCH_TYPE, INSTITUTION_LABEL_KEYS } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";

/** Icons for each institution: Al-Mehrah (Quran/book), Markaz As-Sunnah (School), Al-Ixsaan (University). */
const INSTITUTION_ICONS: Record<InstitutionSlug, LucideIcon> = {
  "al-mehrah": BookOpen,
  "markaz-as-sunnah": School,
  "al-ixsaan": GraduationCap,
};

/** Build the grouped menu for one institution, prefixed with its slug. */
function buildInstitutionGroups(slug: InstitutionSlug) {
  const p = `/dashboard/admin/${slug}`;
  return [
    {
      titleKey: "sidebar.dashboard",
      url: p,
      items: [],
    },
    {
      titleKey: "sidebar.students",
      url: `${p}/student`,
      items: [
        { titleKey: "sidebar.manageStudents", url: `${p}/student` },
        { titleKey: "sidebar.createStudent", url: `${p}/student/add` },
        { titleKey: "sidebar.createFamilyStudents", url: `${p}/student/register-multiple` },
        { titleKey: "sidebar.createStudentUser", url: `${p}/student/user` },
        { titleKey: "sidebar.enrollmentRecords", url: `${p}/student/student-classroom` },
        { titleKey: "sidebar.attendanceManagement", url: `${p}/student/attendance` },
      ],
    },
    {
      titleKey: "sidebar.teachers",
      url: `${p}/teacher`,
      items: [
        { titleKey: "sidebar.manageTeachers", url: `${p}/teacher` },
        { titleKey: "sidebar.createTeacher", url: `${p}/teacher/add` },
        { titleKey: "sidebar.createTeacherUser", url: `${p}/teacher/user` },
      ],
    },
    {
      titleKey: "sidebar.parent",
      url: `${p}/parent`,
      items: [
        { titleKey: "sidebar.manageParents", url: `${p}/parent` },
        { titleKey: "sidebar.createParentUser", url: `${p}/parent/user` },
      ],
    },
    {
      titleKey: "sidebar.classes",
      url: `${p}/class/classroom`,
      items: [
        { titleKey: "sidebar.classrooms", url: `${p}/class/classroom` },
        { titleKey: "sidebar.branches", url: `${p}/class/grade` },
        { titleKey: "sidebar.timetable", url: `${p}/timetable` },
        { titleKey: "sidebar.deactivateClassroom", url: `${p}/class/classroom/deactivate-class` },
      ],
    },
    {
      titleKey: "sidebar.subject",
      url: `${p}/class/subject`,
      items: [
        { titleKey: "sidebar.manageSubject", url: `${p}/class/subject` },
        { titleKey: "sidebar.assignClass", url: `${p}/class/classroom-subject` },
        { titleKey: "sidebar.deactivateSubject", url: `${p}/class/classroom-subject/deactivate-subject` },
      ],
    },
    {
      titleKey: "sidebar.exams",
      url: `${p}/academic/exam`,
      items: [
        { titleKey: "sidebar.examType", url: `${p}/academic/exam-type` },
        { titleKey: "sidebar.manageExams", url: `${p}/academic/exam` },
        { titleKey: "sidebar.examSchedule", url: `${p}/academic/exam-schedule` },
        { titleKey: "sidebar.createResults", url: `${p}/academic/exam-create-results` },
        { titleKey: "sidebar.manageResults", url: `${p}/academic/exam-results` },
        { titleKey: "sidebar.classResults", url: `${p}/academic/exam-class-results` },
      ],
    },
    {
      titleKey: "sidebar.library",
      url: `${p}/library`,
      items: [
        { titleKey: "sidebar.bookInventory", url: `${p}/library` },
        { titleKey: "sidebar.borrowingRecords", url: `${p}/library/records` },
      ],
    },
  ];
}

function buildAdminNav(branchIdBySlug: Partial<Record<InstitutionSlug, string>>): NavItem[] {
  const base: NavItem[] = [
    {
      titleKey: "sidebar.users",
      url: "/dashboard/admin/user",
      icon: UserIcon,
      items: [
        { titleKey: "sidebar.manageAdmin", url: "/dashboard/admin/user/admin" },
        { titleKey: "sidebar.manageFinanceManager", url: "/dashboard/admin/user/financier" },
        { titleKey: "sidebar.systemSettings", url: "/dashboard/admin/settings" },
      ],
    },
  ]
  INSTITUTION_SLUGS.forEach((slug) => {
    const branchId = branchIdBySlug[slug] ?? null
    base.push({
      titleKey: INSTITUTION_LABEL_KEYS[slug],
      url: `/dashboard/admin/${slug}`,
      icon: INSTITUTION_ICONS[slug],
      branchId,
      items: buildInstitutionGroups(slug),
    })
  })
  base.push(
    {
      titleKey: "sidebar.financeDonations",
      url: "/dashboard/admin/finance",
      icon: DollarSign,
      items: [
        { titleKey: "sidebar.donationsDashboard", url: "/dashboard/admin/finance" },
        { titleKey: "sidebar.allDonations", url: "/dashboard/admin/donations" },
        { titleKey: "sidebar.addDonation", url: "/dashboard/admin/donations/add" },
        { titleKey: "sidebar.allExpenses", url: "/dashboard/admin/finance/expenses" },
        { titleKey: "sidebar.addExpense", url: "/dashboard/admin/finance/expenses/add" },
        { titleKey: "sidebar.financeReport", url: "/dashboard/admin/reports/finance" },
      ],
    },
    {
      titleKey: "sidebar.sponsorsDonors",
      url: "/dashboard/admin/sponsor",
      icon: Users,
      items: [
        { titleKey: "sidebar.manageDonors", url: "/dashboard/admin/sponsor" },
        { titleKey: "sidebar.addDonor", url: "/dashboard/admin/sponsor/add" },
      ],
    },
    {
      titleKey: "sidebar.reports",
      url: "/dashboard/admin/reports",
      icon: LineChart,
      items: [
        { titleKey: "sidebar.reportsDashboard", url: "/dashboard/admin/reports" },
        { titleKey: "sidebar.financeReport", url: "/dashboard/admin/reports/finance" },
        { titleKey: "sidebar.studentPerformance", url: "/dashboard/admin/reports/academic/student-performance" },
        { titleKey: "sidebar.attendanceReports", url: "/dashboard/admin/reports/academic/attendance" },
        { titleKey: "sidebar.examResults", url: "/dashboard/admin/reports/academic/exam-results" },
      ],
    }
  )
  return base
}

const teacherNav: NavItem[] = [
  {
    titleKey: "sidebar.myClasses",
    url: "/dashboard/teacher/class",
    icon: BookOpen,
    items: [
      { titleKey: "sidebar.classSchedule", url: "/dashboard/teacher/class" },
    ],
  },
  {
    titleKey: "sidebar.exams",
    url: "/dashboard/teacher/exam",
    icon: ClipboardList,
    items: [
      { titleKey: "sidebar.myExams", url: "/dashboard/teacher/exam" },
      { titleKey: "sidebar.gradeExams", url: "/dashboard/teacher/exam/grading" },
    ],
  },
];

const studentNav: NavItem[] = [
  {
    titleKey: "sidebar.dashboard",
    url: "/dashboard/student",
    icon: BookOpen,
    items: [
      { titleKey: "sidebar.myProfile", url: "/dashboard/student/profile" },
      { titleKey: "sidebar.settings", url: "/dashboard/student/settings" },
    ],
  },
  {
    titleKey: "sidebar.exams",
    url: "/dashboard/student/exams",
    icon: School,
    items: [
      { titleKey: "sidebar.myExams", url: "/dashboard/student/exams" },
      { titleKey: "sidebar.results", url: "/dashboard/student/results" },
    ],
  },
  {
    titleKey: "sidebar.attendance",
    url: "/dashboard/student/attendance",
    icon: Calendar,
    items: [
      { titleKey: "sidebar.attendance", url: "/dashboard/student/attendance" },
    ],
  },
];

/** Finance menu: donations + expenses + report only (no fees/invoices/sponsor payments). */
const financeOnlyNav: NavItem[] = [
  {
    titleKey: "sidebar.financeDashboard",
    url: "/dashboard/admin/finance",
    icon: DollarSign,
    items: [
      { titleKey: "sidebar.donationsDashboard", url: "/dashboard/admin/finance" },
      { titleKey: "sidebar.allDonations", url: "/dashboard/admin/donations" },
      { titleKey: "sidebar.addDonation", url: "/dashboard/admin/donations/add" },
      { titleKey: "sidebar.allExpenses", url: "/dashboard/admin/finance/expenses" },
      { titleKey: "sidebar.addExpense", url: "/dashboard/admin/finance/expenses/add" },
      { titleKey: "sidebar.financeReport", url: "/dashboard/admin/reports/finance" },
    ],
  },
];

const parentNav: NavItem[] = [
  {
    titleKey: "sidebar.dashboard",
    url: "/dashboard/parent",
    icon: Users,
    items: [
      { titleKey: "sidebar.myChildren", url: "/dashboard/parent" },
    ],
  },
];

/** Money access only for admin and financier. Other roles do not see finance. */
const FINANCE_MENU_ROLES = ["admin", "financier"] as const;

function getAdminNavFilteredByFinance(
  role: string,
  branchIdBySlug: Partial<Record<InstitutionSlug, string>>
): NavItem[] {
  const base = buildAdminNav(branchIdBySlug);
  const showFinance = (FINANCE_MENU_ROLES as readonly string[]).includes(role);
  if (showFinance) return base;
  return base.filter((item) => item.titleKey !== "sidebar.financeDonations");
}

const getNavigationItems = (
  role: string,
  branchIdBySlug: Partial<Record<InstitutionSlug, string>>,
  _adminSettings?: { feesEnabled?: boolean } | null
): NavItem[] => {
  switch (role) {
    case "admin":
    case "GLOBAL_SUPER_ADMIN":
    case "BRANCH_SUPER_ADMIN":
    case "BRANCH_ADMIN":
    case "branchAdmin":
      return getAdminNavFilteredByFinance(role, branchIdBySlug);
    case "teacher":
      return teacherNav;
    case "student":
      return studentNav;
    case "financier":
    case "financeManager":
      return financeOnlyNav;
    case "parent":
      return parentNav;
    default:
      return [];
  }
};

export function AppSidebar({ activeBranchId, ...props }: React.ComponentProps<typeof Sidebar> & { activeBranchId?: string | null }) {
  const { data: session } = useSession();
  const { t } = useLanguage();
  const institutionSlug = useInstitutionSlug();
  const currentInstitutionName = institutionSlug ? t(INSTITUTION_LABEL_KEYS[institutionSlug]) : t("sidebar.markazAsSunnah");
  const role = session?.user.role || "guest";

  const { data: branchesData } = useQuery({
    queryKey: ["admin", "branches"],
    queryFn: async () => {
      const res = await fetch(`${API}/admin/branches`);
      if (!res.ok) return [];
      const json = await res.json();
      return json?.data ?? [];
    },
    enabled: !!session?.user?.id && (role === "admin" || role === "GLOBAL_SUPER_ADMIN" || role === "BRANCH_SUPER_ADMIN" || role === "BRANCH_ADMIN" || role === "branchAdmin"),
  });
  const branches = Array.isArray(branchesData) ? branchesData : [];

  const branchIdBySlug = React.useMemo(() => {
    const map: Partial<Record<InstitutionSlug, string>> = {};
    INSTITUTION_SLUGS.forEach((slug) => {
      const branchType = INSTITUTION_BRANCH_TYPE[slug];
      const branch = branches.find((b: { type?: string }) => b.type === branchType);
      if (branch?.id) map[slug] = branch.id;
    });
    return map;
  }, [branches]);

  const navItems = getNavigationItems(role ?? "guest", branchIdBySlug, null);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={[{ name: t("sidebar.markazAsSunnah"), logo: School, plan: t("sidebar.education") }]} currentInstitutionName={currentInstitutionName} currentInstitutionPlan={institutionSlug ? t("sidebar.education") : undefined} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} labelKey="sidebar.platform" activeBranchId={activeBranchId ?? null} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: props.user?.split("@")[0] ?? "Guest",
            email: props.user ?? "guest@example.com",
            avatar: props.user ? props.user.charAt(0).toUpperCase() : "G",
          }}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}