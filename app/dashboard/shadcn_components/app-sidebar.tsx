"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { LucideIcon, Users, Book, School, Calendar, ClipboardList, Library, GraduationCap, BookOpen, Clock, FileText, DollarSign, LineChart, UserIcon, UsersRound, TestTube, ShieldQuestion } from "lucide-react";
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
  title: string;
  url: string;
  icon?: LucideIcon;
  items?: { title: string; url: string }[];
};

const adminNav: NavigationItem[] = [
  {
    title: "Academic",
    url: "/dashboard/admin/academic",
    icon: Calendar,
    items: [
      { title: "Academic Periods", url: "/dashboard/admin/academic/period" },
    ],
  },
  {
    title: "Users",
    url: "/dashboard/admin/user",
    icon: UserIcon,
    items: [
      { title: "Manage Admin", url: "/dashboard/admin/user/admin" },
      { title: "Manage Finance Manager", url: "/dashboard/admin/user/financier" },
    ],
  },
  {
    title: "Students",
    url: "/dashboard/admin/student",
    icon: GraduationCap,
    items: [
      { title: "Manage Students", url: "/dashboard/admin/student" },
      { title: "Create Student", url: "/dashboard/admin/student/add" },
      { title: "Create Family Students", url: "/dashboard/admin/student/register-multiple" },
      { title: "Create Student user", url: "/dashboard/admin/student/user" },
      { title: "Enrollment Records", url: "/dashboard/admin/student/student-classroom" },
      { title: "Attendance Management", url: "/dashboard/admin/student/attendance" },
    ],
  },
  {
    title: "Teachers",
    url: "/dashboard/admin/teachers",
    icon: School,
    items: [
      { title: "Manage Teachers", url: "/dashboard/admin/teacher" },
      { title: "Create Teacher user", url: "/dashboard/admin/teacher/user" },
    ],
  },
  {
    title: "Parent",
    url: "/dashboard/admin/parent",
    icon: UsersRound,
    items: [
      { title: "Manage Parents", url: "/dashboard/admin/parent" },
      { title: "Create parent user", url: "/dashboard/admin/parent/user" },
    ],
  },
  {
    title: "Classes",
    url: "/dashboard/admin/classes",
    icon: BookOpen,
    items: [
      { title: "Classrooms", url: "/dashboard/admin/class/classroom" },
      { title: "Grades", url: "/dashboard/admin/class/grade" },
      { title: "Attendance", url: "/dashboard/admin/class/attendance" },
      { title: "Timetable", url: "/dashboard/admin/timetable" },
      { title: "Deactivate Classroom", url: "/dashboard/admin/class/classroom/deactivate-class" }
    ],
  },
  {
    title: "Subject",
    url: "/dashboard/admin/subject",
    icon: Book,
    items: [
      { title: "Manage Subject", url: "/dashboard/admin/class/subject" },
      { title: "Assign Class", url: "/dashboard/admin/class/classroom-subject" },
      { title: "Deactivate Subject", url: "/dashboard/admin/class/classroom-subject/deactivate-subject" }
    ],
  },
  {
    title: "Exams",
    url: "/dashboard/admin/exam",
    icon: ShieldQuestion,
    items: [
      { title: "Exam Type", url: "/dashboard/admin/academic/exam-type" },
      { title: "Manage Exams", url: "/dashboard/admin/academic/exam" },
      { title: "Exam Schedule", url: "/dashboard/admin/academic/exam-schedule" },
      { title: "Create Results", url: "/dashboard/admin/academic/exam-create-results" },
      { title: "Manage Results", url: "/dashboard/admin/academic/exam-results" },
      { title: "Class Results", url: "/dashboard/admin/academic/exam-class-results" },
      { title: "Result History", url: "/dashboard/admin/academic/exam-history" },
      { title: "Exam Analytics", url: "/dashboard/admin/academic/exam-analytics" },
      { title: "Exam Reports", url: "/dashboard/admin/academic/exam-reports" },
    ],
  },
  {
    title: "Library",
    url: "/dashboard/admin/library",
    icon: Library,
    items: [
      { title: "Book Inventory", url: "/dashboard/admin/library" },
      { title: "Borrowing Records", url: "/dashboard/admin/library/records" },
    ],
  },
  {
    title: "Finance",
    url: "/dashboard/admin/finance",
    icon: DollarSign,
    items: [
      { title: "Dashboard", url: "/dashboard/admin/finance" },
      { title: "Fee Categories", url: "/dashboard/admin/finance/category" },
      { title: "Fee Management", url: "/dashboard/admin/finance/fee" },
      { title: "Assign Fees", url: "/dashboard/admin/finance/assign" },
      { title: "Bulk Assignment", url: "/dashboard/admin/finance/assign/bulk" },
      { title: "Fee Overview", url: "/dashboard/admin/finance/assign/overview" },
      { title: "Sponsor Payments", url: "/dashboard/admin/finance/sponsor-payments" },
    ],
  },
  {
    title: "Sponsors",
    url: "/dashboard/admin/sponsor",
    icon: Users,
    items: [
      { title: "Manage Sponsors", url: "/dashboard/admin/sponsor" },
      { title: "Add Sponsor", url: "/dashboard/admin/sponsor/add" },
      { title: "Sponsor Assignments", url: "/dashboard/admin/sponsor/assignments" },
      { title: "Assign Student", url: "/dashboard/admin/sponsor/assignments/add" },
    ],
  },
  {
    title: "Reports",
    url: "/dashboard/admin/reports",
    icon: LineChart,
    items: [
      { title: "Reports Dashboard", url: "/dashboard/admin/reports" },
      { title: "Student Performance", url: "/dashboard/admin/reports/academic/student-performance" },
      { title: "Fee Collection", url: "/dashboard/admin/reports/financial/fee-collection" },
      { title: "Attendance Reports", url: "/dashboard/admin/reports/academic/attendance" },
      { title: "Exam Results", url: "/dashboard/admin/reports/academic/exam-results" },
      { title: "Financial Summary", url: "/dashboard/admin/reports/financial/financial-summary" },
    ],
  },
];

const teacherNav: NavigationItem[] = [
  {
    title: "My Classes",
    url: "/dashboard/teacher/class",
    icon: BookOpen,
    items: [
      { title: "Class Schedule", url: "/dashboard/teacher/class" },
      { title: "Attendance", url: "/dashboard/teacher/class/attendance" },
    ],
  },
  {
    title: "Courses",
    url: "/dashboard/teacher/course",
    icon: Book,
    items: [
      { title: "My Courses", url: "/dashboard/teacher/course" },
      { title: "Assignments", url: "/dashboard/teacher/course/assignment" },
    ],
  },
  {
    title: "Exams",
    url: "/dashboard/teacher/exam",
    icon: ClipboardList,
    items: [
      { title: "Create Exams", url: "/dashboard/teacher/exam/create" },
      { title: "Grade Exams", url: "/dashboard/teacher/exam/grading" },
    ],
  },
  {
    title: "Students",
    url: "/dashboard/teacher/student",
    icon: GraduationCap,
    items: [
      { title: "Student Roster", url: "/dashboard/teacher/student" },
      { title: "Progress Reports", url: "/dashboard/teacher/students/progress" },
    ],
  },
];

const studentNav: NavigationItem[] = [
  {
    title: "My Classes",
    url: "/dashboard/student/class",
    icon: BookOpen,
    items: [
      { title: "Schedule", url: "/dashboard/student/classes" },
      { title: "Attendance", url: "/dashboard/student/classes/attendance" },
    ],
  },
  {
    title: "Assignments",
    url: "/dashboard/student/assignments",
    icon: ClipboardList,
    items: [
      { title: "Current Assignments", url: "/dashboard/student/assignment" },
      { title: "Submission History", url: "/dashboard/student/assignment/history" },
    ],
  },
  {
    title: "Exams",
    url: "/dashboard/student/exams",
    icon: School,
    items: [
      { title: "Upcoming Exams", url: "/dashboard/student/exam" },
      { title: "Results", url: "/dashboard/student/exams/result" },
    ],
  },
  {
    title: "Library",
    url: "/dashboard/student/library",
    icon: Library,
    items: [
      { title: "Browse Books", url: "/dashboard/student/library" },
      { title: "My Borrowings", url: "/dashboard/student/library/borrowing" },
    ],
  },
];

const financeNav: NavigationItem[] = [
  {
    title: "Finance Dashboard",
    url: "/dashboard/finance",
    icon: DollarSign,
    items: [
      { title: "Dashboard", url: "/dashboard/finance" },
    ],
  },
  {
    title: "Fee Management",
    url: "/dashboard/finance/fee",
    icon: DollarSign,
    items: [
      { title: "Fee Categories", url: "/dashboard/finance/category" },
      { title: "Fee Records", url: "/dashboard/finance/fee" },
      { title: "Create Fee", url: "/dashboard/finance/create" },
      { title: "Assign Fee", url: "/dashboard/finance/assign" },
    ],
  },
  {
    title: "Invoices & Payments",
    url: "/dashboard/finance/invoice",
    icon: FileText,
    items: [
      { title: "Invoices", url: "/dashboard/finance/invoice" },
      { title: "Payments", url: "/dashboard/finance/payments" },
      { title: "Outstanding Balances", url: "/dashboard/finance/balance" },
    ],
  },
  {
    title: "Reports",
    url: "/dashboard/finance/report",
    icon: LineChart,
    items: [
      { title: "Financial Summary", url: "/dashboard/finance/report/summary" },
      { title: "Payment History", url: "/dashboard/finance/report/payments" },
    ],
  },
];

const getNavigationItems = (role: string): NavigationItem[] => {
  switch (role) {
    case "admin":
      return adminNav;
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

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={[{ name: "School Portal", logo: School, plan: "Education" }]} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={getNavigationItems(role)} />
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