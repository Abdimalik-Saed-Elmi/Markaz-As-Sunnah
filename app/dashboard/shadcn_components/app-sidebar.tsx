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
      { title: "Departments", url: "/dashboard/admin/teachers/department" },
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
      { title: "Manage exams", url: "/dashboard/admin/academic/exam" },
      { title: "Manage Results", url: "/dashboard/admin/academic/exam-result" },
    ],
  },
  {
    title: "Library",
    url: "/dashboard/admin/library",
    icon: Library,
    items: [
      { title: "Book Inventory", url: "/dashboard/admin/library" },
      { title: "Borrowing Records", url: "/dashboard/admin/library/record" },
    ],
  },
  {
    title: "Finance",
    url: "/dashboard/admin/finance",
    icon: DollarSign,
    items: [
      { title: "Fee Management", url: "/dashboard/admin/finance/fee" },
      { title: "Payment Records", url: "/dashboard/admin/finance/payment" },
    ],
  },
  {
    title: "Reports",
    url: "/dashboard/admin/reports",
    icon: LineChart,
    items: [
      { title: "Academic Reports", url: "/dashboard/admin/reports/academic" },
      { title: "Attendance Reports", url: "/dashboard/admin/reports/attendance" },
      { title: "Financial Reports", url: "/dashboard/admin/reports/financial" },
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
    title: "Fee Management",
    url: "/dashboard/finance/fee",
    icon: DollarSign,
    items: [
      { title: "Fee Records", url: "/dashboard/finance/fee" },
      { title: "Payment Tracking", url: "/dashboard/finance/payment" },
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