"use client";
import React, { useState } from "react";
import {
  FiUsers,
  FiBook,
  FiCalendar,
  FiDollarSign,
  FiBell,
  FiSearch,
  FiMoreHorizontal,
  FiClock,
  FiCheck,
  FiX,
} from "react-icons/fi";
import Link from "next/link";
import {
  Book,
  GraduationCap,
  Library,
  School,
  User2,
  UserCheck,
  Users,
  Pencil,
  PencilRuler,
  BookOpen,
  Calendar,
  Award,
  DollarSign,
  BarChart4,
  ListChecks,
  Clock,
  UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

// Mock Data
const MOCK_STATS = {
  totalStudents: 1245,
  totalTeachers: 87,
  totalClasses: 42,
  totalSubjects: 18,
  attendanceToday: 92, // percentage
  overdueBooks: 23,
  upcomingExams: 5,
  unpaidFees: 78500,
};

const MOCK_RECENT_STUDENTS = [
  { id: "1", name: "Alex Johnson", grade: "Grade 10", classroom: "10A", dateJoined: "2023-09-01" },
  { id: "2", name: "Maria Garcia", grade: "Grade 8", classroom: "8B", dateJoined: "2023-09-03" },
  { id: "3", name: "James Wilson", grade: "Grade 11", classroom: "11A", dateJoined: "2023-09-05" },
  { id: "4", name: "Sarah Ahmed", grade: "Grade 9", classroom: "9C", dateJoined: "2023-09-06" },
];

const MOCK_ATTENDANCE = [
  { day: "Monday", present: 95, absent: 5 },
  { day: "Tuesday", present: 93, absent: 7 },
  { day: "Wednesday", present: 90, absent: 10 },
  { day: "Thursday", present: 92, absent: 8 },
  { day: "Friday", present: 88, absent: 12 },
];

const MOCK_UPCOMING_EXAMS = [
  { id: "1", name: "Math Midterm", date: "2023-10-15", grade: "Grade 10", subjects: ["Mathematics"] },
  { id: "2", name: "Science Quiz", date: "2023-10-12", grade: "Grade 9", subjects: ["Physics", "Chemistry"] },
  { id: "3", name: "English Essay", date: "2023-10-18", grade: "Grade 11", subjects: ["English Literature"] },
  { id: "4", name: "History Test", date: "2023-10-20", grade: "Grade 8", subjects: ["World History"] },
];

const MOCK_GRADE_DISTRIBUTION = [
  { grade: "Grade 7", students: 210 },
  { grade: "Grade 8", students: 245 },
  { grade: "Grade 9", students: 225 },
  { grade: "Grade 10", students: 230 },
  { grade: "Grade 11", students: 215 },
  { grade: "Grade 12", students: 120 },
];

const MOCK_RECENT_FEES = [
  { id: "1", student: "Alex Johnson", amount: 850, dueDate: "2023-10-30", status: "Pending" },
  { id: "2", student: "Maria Garcia", amount: 850, dueDate: "2023-10-30", status: "Paid" },
  { id: "3", student: "James Wilson", amount: 850, dueDate: "2023-10-30", status: "Overdue" },
  { id: "4", student: "Sarah Ahmed", amount: 850, dueDate: "2023-10-30", status: "Paid" },
];

const navItems = [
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
    icon: Users,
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
    icon: PencilRuler,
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
    icon: BarChart4,
    items: [
      { title: "Academic Reports", url: "/dashboard/admin/reports/academic" },
      { title: "Attendance Reports", url: "/dashboard/admin/reports/attendance" },
      { title: "Financial Reports", url: "/dashboard/admin/reports/financial" },
    ],
  },
];

const Dashboard = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredNavItems = navItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.items.some((subItem) =>
        subItem.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-md px-6 py-5 flex items-center justify-between sticky top-0 z-10 transition-all duration-300">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-500 h-8 w-1 rounded-full"></div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            School Dashboard
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400 group-hover:text-blue-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search modules..."
              className="w-64 pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-sm hover:border-blue-300 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                onClick={() => setSearchTerm("")}
              >
                &times;
              </button>
            )}
          </div>
          <Button variant="outline" size="sm">
            <FiBell className="mr-1" /> 5
          </Button>
        </div>
      </header>

      {/* Search Results with animation */}
      {searchTerm && (
        <div className="px-6 pt-4 pb-2 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all">
            <div className="flex items-center mb-4">
              <FiSearch className="text-blue-500 mr-2" />
              <h2 className="text-lg font-semibold text-gray-800">
                Search Results for "
                <span className="text-blue-500">{searchTerm}</span>"
              </h2>
            </div>

            {filteredNavItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredNavItems.map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-lg bg-gray-50 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center mb-2">
                      <div className="p-2 rounded-full bg-blue-100 mr-3">
                        {React.createElement(item.icon, {
                          className: "text-blue-500",
                          size: 18,
                        })}
                      </div>
                      <h3 className="text-md font-semibold text-gray-800">
                        {item.title}
                      </h3>
                    </div>
                    <ul className="ml-2 space-y-1">
                      {item.items
                        .filter((subItem) =>
                          subItem.title
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase())
                        )
                        .map((subItem) => (
                          <li
                            key={subItem.title}
                            className="pl-2 border-l-2 border-blue-200"
                          >
                            <Link href={subItem.url}>
                              <div className="text-blue-600 hover:text-blue-800 hover:underline text-sm py-1 transition-colors">
                                {subItem.title}
                              </div>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6">
                <div className="text-gray-400 text-5xl mb-4">🔍</div>
                <p className="text-gray-500">
                  No results found for your search.
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Try different keywords or check the navigation menu.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Students"
            value={MOCK_STATS.totalStudents}
            icon={<GraduationCap className="text-blue-500" size={24} />}
            bgColor="bg-blue-50"
          />
          <StatsCard
            title="Total Teachers"
            value={MOCK_STATS.totalTeachers}
            icon={<Users className="text-green-500" size={24} />}
            bgColor="bg-green-50"
          />
          <StatsCard
            title="Total Classes"
            value={MOCK_STATS.totalClasses}
            icon={<School className="text-yellow-500" size={24} />}
            bgColor="bg-yellow-50"
          />
          <StatsCard
            title="Today's Attendance"
            value={`${MOCK_STATS.attendanceToday}%`}
            icon={<FiCheck className="text-purple-500" size={24} />}
            bgColor="bg-purple-50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Upcoming Exams */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                Upcoming Exams
              </h2>
              <Link href="/dashboard/admin/exams">
                <Button size="sm">
                  View All <FiMoreHorizontal className="ml-1" />
                </Button>
              </Link>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {MOCK_UPCOMING_EXAMS.map((exam) => (
                  <div key={exam.id} className="p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-blue-700">{exam.name}</h3>
                        <p className="text-sm text-gray-600">{exam.grade}</p>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="text-blue-500 mr-1" size={14} />
                        <span className="text-sm text-blue-600">
                          {new Date(exam.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {exam.subjects.map((subject) => (
                        <span key={subject} className="text-xs bg-white px-2 py-1 rounded-full text-blue-600">
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Weekly Attendance Chart */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                Weekly Attendance
              </h2>
              <Link href="/dashboard/admin/attendance">
                <Button size="sm">
                  Details <FiMoreHorizontal className="ml-1" />
                </Button>
              </Link>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {MOCK_ATTENDANCE.map((day) => (
                  <div key={day.day} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{day.day}</span>
                      <span className="text-gray-500">{day.present}%</span>
                    </div>
                    <div className="relative pt-1">
                      <Progress
                        className="h-2 rounded-full bg-gray-200"
                        value={day.present}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Grade Distribution */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                Grade Distribution
              </h2>
              <Link href="/dashboard/admin/students">
                <Button size="sm">
                  All Students <FiMoreHorizontal className="ml-1" />
                </Button>
              </Link>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {MOCK_GRADE_DISTRIBUTION.map((item) => (
                  <div key={item.grade} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{item.grade}</span>
                      <span className="text-gray-500">{item.students} students</span>
                    </div>
                    <div className="relative pt-1">
                      <Progress
                        className="h-2 rounded-full bg-gray-200"
                        value={(item.students / MOCK_STATS.totalStudents) * 100}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Students */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                Recently Admitted Students
              </h2>
              <Link href="/dashboard/admin/students">
                <Button size="sm">
                  View All <FiMoreHorizontal className="ml-1" />
                </Button>
              </Link>
            </div>
            <div className="p-4">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="px-4 py-3">Classroom</th>
                    <th className="px-4 py-3">Date Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {MOCK_RECENT_STUDENTS.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-gray-800">
                        {student.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {student.grade}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {student.classroom}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(student.dateJoined).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Fee Payments */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                Recent Fee Payments
              </h2>
              <Link href="/dashboard/admin/finances/fees">
                <Button size="sm">
                  View All <FiMoreHorizontal className="ml-1" />
                </Button>
              </Link>
            </div>
            <div className="p-4">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {MOCK_RECENT_FEES.map((fee) => (
                    <tr
                      key={fee.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-gray-800">
                        {fee.student}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        ${fee.amount}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(fee.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <FeeStatusBadge status={fee.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Access */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md mb-8">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800">
              Quick Access
            </h2>
          </div>
          <div className="p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <QuickAccessCard
              title="Add Student"
              icon={<GraduationCap size={28} />}
              bgColor="bg-blue-50"
              textColor="text-blue-600"
              url="/dashboard/admin/students/new"
            />
            <QuickAccessCard
              title="Take Attendance"
              icon={<Calendar size={28} />}
              bgColor="bg-green-50"
              textColor="text-green-600"
              url="/dashboard/admin/attendance/daily"
            />
            <QuickAccessCard
              title="Collect Fees"
              icon={<DollarSign size={28} />}
              bgColor="bg-purple-50"
              textColor="text-purple-600"
              url="/dashboard/admin/finances/fees/collect"
            />
            <QuickAccessCard
              title="Schedule Exam"
              icon={<PencilRuler size={28} />}
              bgColor="bg-yellow-50"
              textColor="text-yellow-600"
              url="/dashboard/admin/exams/schedule"
            />
            <QuickAccessCard
              title="Add Teacher"
              icon={<Users size={28} />}
              bgColor="bg-red-50"
              textColor="text-red-600"
              url="/dashboard/admin/teachers/new"
            />
            <QuickAccessCard
              title="Academic Reports"
              icon={<BarChart4 size={28} />}
              bgColor="bg-indigo-50"
              textColor="text-indigo-600"
              url="/dashboard/admin/reports/academic"
            />
          </div>
        </div>

        {/* Additional Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard
            title="Upcoming Exams"
            value={MOCK_STATS.upcomingExams}
            icon={<PencilRuler className="text-indigo-500" size={24} />}
            bgColor="bg-indigo-50"
          />
          <StatsCard
            title="Books Overdue"
            value={MOCK_STATS.overdueBooks}
            icon={<Book className="text-red-500" size={24} />}
            bgColor="bg-red-50"
          />
          <StatsCard
            title="Unpaid Fees"
            value={`$${MOCK_STATS.unpaidFees.toLocaleString()}`}
            icon={<FiDollarSign className="text-orange-500" size={24} />}
            bgColor="bg-orange-50"
          />
        </div>
      </div>
    </div>
  );
};

// Helper components
const StatsCard = ({
  title,
  value,
  icon,
  bgColor = "bg-gray-100",
}: any) => (
  <div className="bg-white rounded-xl shadow-sm p-6 flex items-center hover:shadow-md transition-all">
    <div className={`${bgColor} p-3 rounded-lg mr-4`}>{icon}</div>
    <div className="flex-1">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-semibold text-gray-800">{value}</p>
    </div>
  </div>
);

const QuickAccessCard = ({ title, icon, bgColor, textColor, url }: any) => (
  <Link href={url}>
    <div className={`${bgColor} rounded-xl p-4 text-center hover:shadow-md transition-all cursor-pointer`}>
      <div className="flex justify-center mb-3">
        <div className={`${textColor}`}>{icon}</div>
      </div>
      <p className={`${textColor} font-medium`}>{title}</p>
    </div>
  </Link>
);

const FeeStatusBadge = ({ status }: any) => {
  let classes = "px-2 py-1 text-xs rounded-full font-medium ";

  if (status === "Paid") classes += "bg-green-100 text-green-700";
  else if (status === "Processing") classes += "bg-blue-100 text-blue-700";
  else if (status === "Pending") classes += "bg-yellow-100 text-yellow-700";
  else if (status === "Overdue") classes += "bg-red-100 text-red-700";
  else classes += "bg-gray-100 text-gray-700";

  return <span className={classes}>{status}</span>;
};

export default Dashboard;
