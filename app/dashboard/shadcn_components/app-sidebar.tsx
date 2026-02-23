"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { LucideIcon, Users, Book, School, Calendar, ClipboardList, Library, GraduationCap, BookOpen, Clock, FileText, DollarSign, LineChart, UserIcon, UsersRound, TestTube, ShieldQuestion, Gift } from "lucide-react";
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
      { titleKey: "sidebar.donationReport", url: "/dashboard/admin/reports/donations" },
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
      { titleKey: "sidebar.studentPerformance", url: "/dashboard/admin/reports/academic/student-performance" },
      { titleKey: "sidebar.attendanceReports", url: "/dashboard/admin/reports/academic/attendance" },
      { titleKey: "sidebar.examResults", url: "/dashboard/admin/reports/academic/exam-results" },
      { titleKey: "sidebar.donationReport", url: "/dashboard/admin/reports/donations" },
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
      { titleKey: "sidebar.attendance", url: "/dashboard/teacher/class/attendance" },
    ],
  },
  {
    titleKey: "sidebar.courses",
    url: "/dashboard/teacher/course",
    icon: Book,
    items: [
      { titleKey: "sidebar.myCourses", url: "/dashboard/teacher/course" },
      { titleKey: "sidebar.assignments", url: "/dashboard/teacher/course/assignment" },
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
  {
    titleKey: "sidebar.students",
    url: "/dashboard/teacher/student",
    icon: GraduationCap,
    items: [
      { titleKey: "sidebar.studentRoster", url: "/dashboard/teacher/student" },
      { titleKey: "sidebar.progressReports", url: "/dashboard/teacher/students/progress" },
    ],
  },
];

const studentNav: NavigationItem[] = [
  {
    titleKey: "sidebar.myClasses",
    url: "/dashboard/student/class",
    icon: BookOpen,
    items: [
      { titleKey: "sidebar.schedule", url: "/dashboard/student/classes" },
      { titleKey: "sidebar.attendance", url: "/dashboard/student/classes/attendance" },
    ],
  },
  {
    titleKey: "sidebar.assignments",
    url: "/dashboard/student/assignments",
    icon: ClipboardList,
    items: [
      { titleKey: "sidebar.currentAssignments", url: "/dashboard/student/assignment" },
      { titleKey: "sidebar.submissionHistory", url: "/dashboard/student/assignment/history" },
    ],
  },
  {
    titleKey: "sidebar.exams",
    url: "/dashboard/student/exams",
    icon: School,
    items: [
      { titleKey: "sidebar.upcomingExams", url: "/dashboard/student/exam" },
      { titleKey: "sidebar.results", url: "/dashboard/student/exams/result" },
    ],
  },
  {
    titleKey: "sidebar.library",
    url: "/dashboard/student/library",
    icon: Library,
    items: [
      { titleKey: "sidebar.browseBooks", url: "/dashboard/student/library" },
      { titleKey: "sidebar.myBorrowings", url: "/dashboard/student/library/borrowing" },
    ],
  },
];

const financeNav: NavigationItem[] = [
  {
    titleKey: "sidebar.financeDashboard",
    url: "/dashboard/finance",
    icon: DollarSign,
    items: [
      { titleKey: "sidebar.dashboard", url: "/dashboard/finance" },
    ],
  },
  {
    titleKey: "sidebar.feeManagement",
    url: "/dashboard/finance/fee",
    icon: DollarSign,
    items: [
      { titleKey: "sidebar.feeCategories", url: "/dashboard/finance/category" },
      { titleKey: "sidebar.feeRecords", url: "/dashboard/finance/fee" },
      { titleKey: "sidebar.createFee", url: "/dashboard/finance/create" },
      { titleKey: "sidebar.assignFee", url: "/dashboard/finance/assign" },
    ],
  },
  {
    titleKey: "sidebar.invoicesPayments",
    url: "/dashboard/finance/invoice",
    icon: FileText,
    items: [
      { titleKey: "sidebar.invoices", url: "/dashboard/finance/invoice" },
      { titleKey: "sidebar.payments", url: "/dashboard/finance/payments" },
      { titleKey: "sidebar.outstandingBalances", url: "/dashboard/finance/balance" },
    ],
  },
  {
    titleKey: "sidebar.reports",
    url: "/dashboard/finance/report",
    icon: LineChart,
    items: [
      { titleKey: "sidebar.financialSummary", url: "/dashboard/finance/report/summary" },
      { titleKey: "sidebar.paymentHistory", url: "/dashboard/finance/report/payments" },
    ],
  },
];

const sidebarDashboardKey = "sidebar.donationsDashboard";

function getAdminNavWithSettings(
  settings: { feesEnabled?: boolean } | null
): NavigationItem[] {
  const base = [...adminNav];
  if (settings && settings.feesEnabled === false) {
    return base.map((item) => {
      if (item.titleKey === "sidebar.financeDonations") {
        return { ...item, items: [{ titleKey: sidebarDashboardKey, url: "/dashboard/admin/finance" }] };
      }
      return item;
    });
  }
  return base;
}

const getNavigationItems = (
  role: string,
  adminSettings?: { feesEnabled?: boolean } | null
): NavigationItem[] => {
  switch (role) {
    case "admin":
    case "GLOBAL_SUPER_ADMIN":
    case "BRANCH_SUPER_ADMIN":
    case "BRANCH_ADMIN":
    case "branchAdmin":
      return getAdminNavWithSettings(adminSettings ?? null);
    case "teacher":
      return teacherNav;
    case "student":
      return studentNav;
    case "financeManager":
      return financeNav;
    default:
      return [];
  }
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();
  const role = session?.user.role || "guest";

  const { data: settingsData } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: async () => {
      const res = await fetch("/api/admin/settings");
      if (res.status === 401) return null;
      const json = await res.json();
      return json.success ? json.data : null;
    },
    enabled: ["admin", "GLOBAL_SUPER_ADMIN", "BRANCH_SUPER_ADMIN", "BRANCH_ADMIN", "branchAdmin"].includes(role),
  });

  const navItems = getNavigationItems(role ?? "guest", settingsData);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={[{ name: "Markaz As-Sunnah", logo: School, plan: "Education" }]} />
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