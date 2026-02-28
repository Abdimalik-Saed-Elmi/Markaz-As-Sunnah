"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { LucideIcon, Users, Book, School, Calendar, ClipboardList, Library, GraduationCap, BookOpen, Clock, FileText, DollarSign, LineChart, UserIcon, UsersRound, TestTube, ShieldQuestion, Gift } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { TeamSwitcher } from "./team-switcher";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";

type NavigationItem = {
  titleKey: string;
  url: string;
  icon?: LucideIcon;
  items?: { titleKey: string; url: string }[];
};

const adminNav: NavigationItem[] = [
  {
    titleKey: "sidebar.academic",
    url: "/dashboard/admin/academic",
    icon: Calendar,
    items: [
      { titleKey: "sidebar.academicPeriods", url: "/dashboard/admin/academic/period" },
    ],
  },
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
  {
    titleKey: "sidebar.students",
    url: "/dashboard/admin/student",
    icon: GraduationCap,
    items: [
      { titleKey: "sidebar.manageStudents", url: "/dashboard/admin/student" },
      { titleKey: "sidebar.createStudent", url: "/dashboard/admin/student/add" },
      { titleKey: "sidebar.createFamilyStudents", url: "/dashboard/admin/student/register-multiple" },
      { titleKey: "sidebar.createStudentUser", url: "/dashboard/admin/student/user" },
      { titleKey: "sidebar.enrollmentRecords", url: "/dashboard/admin/student/student-classroom" },
      { titleKey: "sidebar.attendanceManagement", url: "/dashboard/admin/student/attendance" },
    ],
  },
  {
    titleKey: "sidebar.teachers",
    url: "/dashboard/admin/teachers",
    icon: School,
    items: [
      { titleKey: "sidebar.manageTeachers", url: "/dashboard/admin/teacher" },
      { titleKey: "sidebar.createTeacher", url: "/dashboard/admin/teacher/add" },
      { titleKey: "sidebar.createTeacherUser", url: "/dashboard/admin/teacher/user" },
    ],
  },
  {
    titleKey: "sidebar.parent",
    url: "/dashboard/admin/parent",
    icon: UsersRound,
    items: [
      { titleKey: "sidebar.manageParents", url: "/dashboard/admin/parent" },
      { titleKey: "sidebar.createParentUser", url: "/dashboard/admin/parent/user" },
    ],
  },
  {
    titleKey: "sidebar.classes",
    url: "/dashboard/admin/classes",
    icon: BookOpen,
    items: [
      { titleKey: "sidebar.classrooms", url: "/dashboard/admin/class/classroom" },
      { titleKey: "sidebar.branches", url: "/dashboard/admin/class/grade" },
      { titleKey: "sidebar.timetable", url: "/dashboard/admin/timetable" },
      { titleKey: "sidebar.deactivateClassroom", url: "/dashboard/admin/class/classroom/deactivate-class" }
    ],
  },
  {
    titleKey: "sidebar.subject",
    url: "/dashboard/admin/subject",
    icon: Book,
    items: [
      { titleKey: "sidebar.manageSubject", url: "/dashboard/admin/class/subject" },
      { titleKey: "sidebar.assignClass", url: "/dashboard/admin/class/classroom-subject" },
      { titleKey: "sidebar.deactivateSubject", url: "/dashboard/admin/class/classroom-subject/deactivate-subject" }
    ],
  },
  {
    titleKey: "sidebar.exams",
    url: "/dashboard/admin/exam",
    icon: ShieldQuestion,
    items: [
      { titleKey: "sidebar.examType", url: "/dashboard/admin/academic/exam-type" },
      { titleKey: "sidebar.manageExams", url: "/dashboard/admin/academic/exam" },
      { titleKey: "sidebar.examSchedule", url: "/dashboard/admin/academic/exam-schedule" },
      { titleKey: "sidebar.createResults", url: "/dashboard/admin/academic/exam-create-results" },
      { titleKey: "sidebar.manageResults", url: "/dashboard/admin/academic/exam-results" },
      { titleKey: "sidebar.classResults", url: "/dashboard/admin/academic/exam-class-results" },
    ],
  },
  {
    titleKey: "sidebar.library",
    url: "/dashboard/admin/library",
    icon: Library,
    items: [
      { titleKey: "sidebar.bookInventory", url: "/dashboard/admin/library" },
      { titleKey: "sidebar.borrowingRecords", url: "/dashboard/admin/library/records" },
    ],
  },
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
  },
];

const teacherNav: NavigationItem[] = [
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

const studentNav: NavigationItem[] = [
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
const financeOnlyNav: NavigationItem[] = [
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

const parentNav: NavigationItem[] = [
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

function getAdminNavFilteredByFinance(role: string): NavigationItem[] {
  const base = [...adminNav];
  const showFinance = (FINANCE_MENU_ROLES as readonly string[]).includes(role);
  if (showFinance) return base;
  return base.filter((item) => item.titleKey !== "sidebar.financeDonations");
}

const getNavigationItems = (
  role: string,
  _adminSettings?: { feesEnabled?: boolean } | null
): NavigationItem[] => {
  switch (role) {
    case "admin":
    case "GLOBAL_SUPER_ADMIN":
    case "BRANCH_SUPER_ADMIN":
    case "BRANCH_ADMIN":
    case "branchAdmin":
      return getAdminNavFilteredByFinance(role);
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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();
  const { t } = useLanguage();
  const role = session?.user.role || "guest";

  const navItems = getNavigationItems(role ?? "guest", null);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={[{ name: t("sidebar.markazAsSunnah"), logo: School, plan: t("sidebar.education") }]} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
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