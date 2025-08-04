"use client";
import React, { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  FiRefreshCw,
  FiAlertCircle,
  FiWifi,
  FiWifiOff,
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
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";

// Enhanced Types
interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalSubjects: number;
  attendanceToday: number;
  overdueBooks: number;
  upcomingExams: number;
  unpaidFees: number;
}

interface RecentStudent {
  id: string;
  name: string;
  grade: string;
  classroom: string;
  dateJoined: string;
}

interface RecentFee {
  id: string;
  student: string;
  amount: number;
  dueDate: string;
  status: string;
}

interface UpcomingExam {
  id: string;
  name: string;
  date: string;
  grade: string;
  subjects: string[];
}

interface WeeklyAttendance {
  day: string;
  present: number;
  absent: number;
}

interface GradeDistribution {
  grade: string;
  students: number;
}

interface ErrorState {
  hasError: boolean;
  message: string;
  retry?: () => void;
}

// Custom hooks for better error handling and performance
const useApiQuery = <T,>(
  queryKey: string[],
  queryFn: () => Promise<T>,
  options?: {
    staleTime?: number;
    retry?: number;
    retryDelay?: number;
  }
) => {
  return useQuery({
    queryKey,
    queryFn,
    staleTime: options?.staleTime || 5 * 60 * 1000,
    retry: options?.retry || 3,
    retryDelay: options?.retryDelay || 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });
};

// Skeleton Components for better loading states
const StatsCardSkeleton = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-6 flex items-center"
  >
    <div className="bg-gray-200 p-3 rounded-lg mr-4 animate-pulse">
      <div className="w-6 h-6 bg-gray-300 rounded"></div>
    </div>
    <div className="flex-1">
      <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
      <div className="h-8 bg-gray-200 rounded w-16 animate-pulse"></div>
    </div>
  </motion.div>
);

const TableSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center space-x-4 p-3 animate-pulse">
        <div className="h-4 bg-gray-200 rounded flex-1"></div>
        <div className="h-4 bg-gray-200 rounded w-16"></div>
        <div className="h-4 bg-gray-200 rounded w-12"></div>
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </div>
    ))}
  </div>
);

const ChartSkeleton = ({ items = 5 }: { items?: number }) => (
  <div className="space-y-4">
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className="space-y-1">
        <div className="flex justify-between text-sm">
          <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
        </div>
        <div className="h-2 bg-gray-200 rounded-full animate-pulse"></div>
      </div>
    ))}
  </div>
);

// Error Boundary Component
const ErrorBoundary = ({ 
  error, 
  retry, 
  children 
}: { 
  error: ErrorState | null; 
  retry?: () => void; 
  children: React.ReactNode; 
}) => {
  if (!error?.hasError) return <>{children}</>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-red-50 border border-red-200 rounded-xl p-6 text-center"
    >
      <div className="flex justify-center mb-4">
        <XCircle className="text-red-500" size={48} />
      </div>
      <h3 className="text-lg font-semibold text-red-800 mb-2">
        Something went wrong
      </h3>
      <p className="text-red-600 mb-4">{error.message}</p>
      {retry && (
        <Button 
          onClick={retry} 
          variant="outline" 
          className="border-red-300 text-red-700 hover:bg-red-50"
        >
          <FiRefreshCw className="mr-2" size={16} />
          Try Again
        </Button>
      )}
    </motion.div>
  );
};

// Network Status Component
const NetworkStatus = ({ isOnline }: { isOnline: boolean }) => (
  <AnimatePresence>
    {!isOnline && (
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        className="fixed top-4 right-4 z-50 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2"
      >
        <FiWifiOff size={16} />
        <span className="text-sm font-medium">You're offline</span>
      </motion.div>
    )}
  </AnimatePresence>
);

// Navigation items (same as before)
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

const DashboardImproved = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOnline, setIsOnline] = useState(true);
  const [error, setError] = useState<ErrorState | null>(null);
  const queryClient = useQueryClient();

  // Network status monitoring
  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Error handling wrapper
  const handleApiError = useCallback((error: AxiosError, context: string) => {
    console.error(`API Error in ${context}:`, error);
    
    let message = "Something went wrong. Please try again.";
    
    if (error.response?.status === 401) {
      message = "You are not authorized to view this data.";
    } else if (error.response?.status === 403) {
      message = "Access denied. Please contact your administrator.";
    } else if (error.response?.status === 404) {
      message = "The requested data was not found.";
    } else if (error.response?.status && error.response.status >= 500) {
      message = "Server error. Please try again later.";
    } else if (!navigator.onLine) {
      message = "You are offline. Please check your connection.";
    }

    setError({ hasError: true, message });
    toast.error(message);
  }, []);

  // API queries with enhanced error handling
  const { 
    data: stats, 
    isLoading: statsLoading, 
    error: statsError,
    refetch: refetchStats 
  } = useApiQuery<DashboardStats>(
    ["admin-dashboard-stats"],
    async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard/stats`);
        return response.data;
      } catch (error) {
        handleApiError(error as AxiosError, "dashboard stats");
        throw error;
      }
    },
    { staleTime: 2 * 60 * 1000 } // 2 minutes
  );

  const { 
    data: recentStudents, 
    isLoading: studentsLoading,
    error: studentsError,
    refetch: refetchStudents 
  } = useApiQuery<RecentStudent[]>(
    ["admin-recent-students"],
    async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard/recent-students`);
        return response.data;
      } catch (error) {
        handleApiError(error as AxiosError, "recent students");
        throw error;
      }
    }
  );

  const { 
    data: recentFees, 
    isLoading: feesLoading,
    error: feesError,
    refetch: refetchFees 
  } = useApiQuery<RecentFee[]>(
    ["admin-recent-fees"],
    async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard/recent-fees`);
        return response.data;
      } catch (error) {
        handleApiError(error as AxiosError, "recent fees");
        throw error;
      }
    }
  );

  const { 
    data: upcomingExams, 
    isLoading: examsLoading,
    error: examsError,
    refetch: refetchExams 
  } = useApiQuery<UpcomingExam[]>(
    ["admin-upcoming-exams"],
    async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard/upcoming-exams`);
        return response.data;
      } catch (error) {
        handleApiError(error as AxiosError, "upcoming exams");
        throw error;
      }
    }
  );

  const { 
    data: weeklyAttendance, 
    isLoading: attendanceLoading,
    error: attendanceError,
    refetch: refetchAttendance 
  } = useApiQuery<WeeklyAttendance[]>(
    ["admin-weekly-attendance"],
    async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard/weekly-attendance`);
        return response.data;
      } catch (error) {
        handleApiError(error as AxiosError, "weekly attendance");
        throw error;
      }
    }
  );

  const { 
    data: gradeDistribution, 
    isLoading: gradeLoading,
    error: gradeError,
    refetch: refetchGrade 
  } = useApiQuery<GradeDistribution[]>(
    ["admin-grade-distribution"],
    async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard/grade-distribution`);
        return response.data;
      } catch (error) {
        handleApiError(error as AxiosError, "grade distribution");
        throw error;
      }
    }
  );

  // Memoized filtered navigation items for performance
  const filteredNavItems = useMemo(() => 
    navItems.filter(
      (item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.items.some((subItem) =>
          subItem.title.toLowerCase().includes(searchTerm.toLowerCase())
        )
    ), [searchTerm]
  );

  // Global refresh function
  const refreshAllData = useCallback(() => {
    setError(null);
    queryClient.invalidateQueries();
    toast.success("Data refreshed successfully");
  }, [queryClient]);

  // Check if any critical data has errors
  const hasCriticalErrors = statsError || studentsError || feesError;

  return (
    <div className="bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
      <NetworkStatus isOnline={isOnline} />
      
      {/* Header with refresh button */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white/80 backdrop-blur-md shadow-lg px-4 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between sticky top-0 z-10 gap-4"
      >
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-8 w-1 rounded-full"></div>
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text tracking-tight">
            School Dashboard
          </h1>
        </div>
        
        <div className="flex items-center space-x-2 sm:space-x-4 w-full sm:w-auto">
          {/* Mobile-optimized search */}
          <div className="relative group flex-1 sm:flex-none">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400 group-hover:text-blue-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search modules..."
              className="w-full sm:w-64 pl-10 pr-4 py-2 sm:py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-sm hover:border-blue-300 transition-all text-sm sm:text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                onClick={() => setSearchTerm("")}
              >
                <FiX size={16} />
              </button>
            )}
          </div>
          
          {/* Refresh button */}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshAllData}
            disabled={!isOnline}
            className="hidden sm:flex"
          >
            <FiRefreshCw className="mr-1" size={16} />
            Refresh
          </Button>
          
          <Button variant="outline" size="sm" className="relative group">
            <FiBell className="mr-1 group-hover:text-blue-500 transition-colors" size={16} />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center animate-pulse">
              5
            </span>
          </Button>
        </div>
      </motion.header>

      {/* Critical Error Display */}
      <AnimatePresence>
        {hasCriticalErrors && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-4 sm:mx-6 mt-4"
          >
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
              <div className="flex justify-center mb-4">
                <XCircle className="text-red-500" size={48} />
              </div>
              <h3 className="text-lg font-semibold text-red-800 mb-2">
                Critical data failed to load
              </h3>
              <p className="text-red-600 mb-4">Some dashboard data could not be loaded.</p>
              <Button 
                onClick={refreshAllData} 
                variant="outline" 
                className="border-red-300 text-red-700 hover:bg-red-50"
              >
                <FiRefreshCw className="mr-2" size={16} />
                Refresh All Data
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Results */}
      <AnimatePresence>
        {searchTerm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 sm:px-6 pt-4 pb-2"
          >
            <div className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-4 sm:p-6 border border-gray-100 hover:shadow-xl transition-all">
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
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-lg bg-gradient-to-br from-gray-50 to-blue-50 hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 transform hover:scale-[1.02]"
                    >
                      <div className="flex items-center mb-2">
                        <div className="p-2 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 mr-3">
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
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-6"
                >
                  <div className="text-gray-400 text-5xl mb-4 animate-bounce">🔍</div>
                  <p className="text-gray-500">No results found for your search.</p>
                  <p className="text-gray-400 text-sm mt-1">
                    Try different keywords or check the navigation menu.
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="px-4 sm:px-6 py-6 sm:py-8"
      >
        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => <StatsCardSkeleton key={i} />)
          ) : (
            <>
              <StatsCard
                title="Total Students"
                value={stats?.totalStudents || 0}
                icon={<GraduationCap className="text-blue-500" size={24} />}
                bgColor="bg-gradient-to-br from-blue-50 to-indigo-50"
                error={statsError}
                retry={refetchStats}
              />
              <StatsCard
                title="Total Teachers"
                value={stats?.totalTeachers || 0}
                icon={<Users className="text-green-500" size={24} />}
                bgColor="bg-gradient-to-br from-green-50 to-emerald-50"
                error={statsError}
                retry={refetchStats}
              />
              <StatsCard
                title="Total Classes"
                value={stats?.totalClasses || 0}
                icon={<School className="text-yellow-500" size={24} />}
                bgColor="bg-gradient-to-br from-yellow-50 to-amber-50"
                error={statsError}
                retry={refetchStats}
              />
              <StatsCard
                title="Today's Attendance"
                value={`${stats?.attendanceToday || 0}%`}
                icon={<FiCheck className="text-purple-500" size={24} />}
                bgColor="bg-gradient-to-br from-purple-50 to-violet-50"
                error={statsError}
                retry={refetchStats}
              />
            </>
          )}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Upcoming Exams */}
          <ChartCard
            title="Upcoming Exams"
            icon={<PencilRuler className="text-blue-500" size={20} />}
            bgColor="bg-gradient-to-r from-blue-50 to-indigo-50"
            buttonColor="hover:bg-blue-100"
            url="/dashboard/admin/exams"
            loading={examsLoading}
            error={examsError}
            retry={refetchExams}
          >
            {examsLoading ? (
              <TableSkeleton rows={4} />
            ) : (
              <div className="space-y-3">
                {upcomingExams?.slice(0, 4).map((exam) => (
                  <motion.div
                    key={exam.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg hover:from-blue-100 hover:to-indigo-100 transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-blue-700 text-sm sm:text-base">{exam.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-600">{exam.grade}</p>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="text-blue-500 mr-1" size={14} />
                        <span className="text-xs sm:text-sm text-blue-600">
                          {new Date(exam.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {exam.subjects.slice(0, 3).map((subject) => (
                        <span key={subject} className="text-xs bg-white/80 backdrop-blur-sm px-2 py-1 rounded-full text-blue-600 shadow-sm">
                          {subject}
                        </span>
                      ))}
                      {exam.subjects.length > 3 && (
                        <span className="text-xs bg-white/80 backdrop-blur-sm px-2 py-1 rounded-full text-blue-600 shadow-sm">
                          +{exam.subjects.length - 3} more
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
                {(!upcomingExams || upcomingExams.length === 0) && (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    No upcoming exams
                  </div>
                )}
              </div>
            )}
          </ChartCard>

          {/* Weekly Attendance Chart */}
          <ChartCard
            title="Weekly Attendance"
            icon={<Calendar className="text-green-500" size={20} />}
            bgColor="bg-gradient-to-r from-green-50 to-emerald-50"
            buttonColor="hover:bg-green-100"
            url="/dashboard/admin/attendance"
            loading={attendanceLoading}
            error={attendanceError}
            retry={refetchAttendance}
          >
            {attendanceLoading ? (
              <ChartSkeleton items={5} />
            ) : (
              <div className="space-y-4">
                {weeklyAttendance?.map((day) => (
                  <motion.div
                    key={day.day}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-1"
                  >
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
                  </motion.div>
                ))}
                {(!weeklyAttendance || weeklyAttendance.length === 0) && (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    No attendance data available
                  </div>
                )}
              </div>
            )}
          </ChartCard>

          {/* Grade Distribution */}
          <ChartCard
            title="Grade Distribution"
            icon={<BarChart4 className="text-purple-500" size={20} />}
            bgColor="bg-gradient-to-r from-purple-50 to-violet-50"
            buttonColor="hover:bg-purple-100"
            url="/dashboard/admin/students"
            loading={gradeLoading}
            error={gradeError}
            retry={refetchGrade}
          >
            {gradeLoading ? (
              <ChartSkeleton items={5} />
            ) : (
              <div className="space-y-4">
                {gradeDistribution?.map((item) => (
                  <motion.div
                    key={item.grade}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-1"
                  >
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{item.grade}</span>
                      <span className="text-gray-500">{item.students} students</span>
                    </div>
                    <div className="relative pt-1">
                      <Progress
                        className="h-2 rounded-full bg-gray-200"
                        value={stats ? (item.students / stats.totalStudents) * 100 : 0}
                      />
                    </div>
                  </motion.div>
                ))}
                {(!gradeDistribution || gradeDistribution.length === 0) && (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    No grade distribution data
                  </div>
                )}
              </div>
            )}
          </ChartCard>
        </div>

        {/* Tables Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Recent Students */}
          <TableCard
            title="Recently Admitted Students"
            icon={<GraduationCap className="text-yellow-500" size={20} />}
            bgColor="bg-gradient-to-r from-yellow-50 to-amber-50"
            buttonColor="hover:bg-yellow-100"
            url="/dashboard/admin/students"
            loading={studentsLoading}
            error={studentsError}
            retry={refetchStudents}
          >
            {studentsLoading ? (
              <TableSkeleton rows={4} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                      <th className="px-2 sm:px-4 py-3">Name</th>
                      <th className="px-2 sm:px-4 py-3">Grade</th>
                      <th className="px-2 sm:px-4 py-3">Class</th>
                      <th className="px-2 sm:px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentStudents?.map((student) => (
                      <motion.tr
                        key={student.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-yellow-50/50 transition-colors"
                      >
                        <td className="px-2 sm:px-4 py-3 text-sm font-medium text-gray-800">
                          {student.name}
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-600">
                          {student.grade}
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-600">
                          {student.classroom}
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-600">
                          {new Date(student.dateJoined).toLocaleDateString()}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {(!recentStudents || recentStudents.length === 0) && !studentsLoading && (
              <div className="text-center py-4 text-gray-500 text-sm">
                No recent students
              </div>
            )}
          </TableCard>

          {/* Recent Fee Payments */}
          <TableCard
            title="Recent Fee Payments"
            icon={<DollarSign className="text-emerald-500" size={20} />}
            bgColor="bg-gradient-to-r from-emerald-50 to-teal-50"
            buttonColor="hover:bg-emerald-100"
            url="/dashboard/admin/finances/fees"
            loading={feesLoading}
            error={feesError}
            retry={refetchFees}
          >
            {feesLoading ? (
              <TableSkeleton rows={4} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                      <th className="px-2 sm:px-4 py-3">Student</th>
                      <th className="px-2 sm:px-4 py-3">Amount</th>
                      <th className="px-2 sm:px-4 py-3">Due Date</th>
                      <th className="px-2 sm:px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentFees?.map((fee) => (
                      <motion.tr
                        key={fee.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-emerald-50/50 transition-colors"
                      >
                        <td className="px-2 sm:px-4 py-3 text-sm font-medium text-gray-800">
                          {fee.student}
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-600">
                          ${fee.amount}
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-600">
                          {new Date(fee.dueDate).toLocaleDateString()}
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm">
                          <FeeStatusBadge status={fee.status} />
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {(!recentFees || recentFees.length === 0) && !feesLoading && (
              <div className="text-center py-4 text-gray-500 text-sm">
                No recent fee payments
              </div>
            )}
          </TableCard>
        </div>

        {/* Quick Access */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg overflow-hidden mb-6 sm:mb-8"
        >
          <div className="p-4 sm:p-6 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-blue-50">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center">
              <ListChecks className="mr-2 text-indigo-500" size={20} />
              Quick Access
            </h2>
          </div>
          <div className="p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            <QuickAccessCard
              title="Add Student"
              icon={<GraduationCap size={24} />}
              bgColor="bg-gradient-to-br from-blue-50 to-indigo-50"
              textColor="text-blue-600"
              url="/dashboard/admin/student/add"
            />
            <QuickAccessCard
              title="Take Attendance"
              icon={<Calendar size={24} />}
              bgColor="bg-gradient-to-br from-green-50 to-emerald-50"
              textColor="text-green-600"
              url="/dashboard/admin/student/attendance"
            />
            <QuickAccessCard
              title="Collect Fees"
              icon={<DollarSign size={24} />}
              bgColor="bg-gradient-to-br from-purple-50 to-violet-50"
              textColor="text-purple-600"
              url="/dashboard/admin/finance"
            />
            <QuickAccessCard
              title="Exams"
              icon={<PencilRuler size={24} />}
              bgColor="bg-gradient-to-br from-yellow-50 to-amber-50"
              textColor="text-yellow-600"
              url="/dashboard/admin/academic/exam"
            />
            <QuickAccessCard
              title="Add Teacher"
              icon={<Users size={24} />}
              bgColor="bg-gradient-to-br from-red-50 to-rose-50"
              textColor="text-red-600"
              url="/dashboard/admin/teacher/add"
            />
            <QuickAccessCard
              title="Academic Reports"
              icon={<BarChart4 size={24} />}
              bgColor="bg-gradient-to-br from-indigo-50 to-blue-50"
              textColor="text-indigo-600"
              url="/dashboard/admin/reports"
            />
          </div>
        </motion.div>

        {/* Additional Stats Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
        >
          {statsLoading ? (
            Array.from({ length: 3 }).map((_, i) => <StatsCardSkeleton key={i} />)
          ) : (
            <>
              <StatsCard
                title="Upcoming Exams"
                value={stats?.upcomingExams || 0}
                icon={<PencilRuler className="text-indigo-500" size={24} />}
                bgColor="bg-gradient-to-br from-indigo-50 to-blue-50"
                error={statsError}
                retry={refetchStats}
              />
              <StatsCard
                title="Books Overdue"
                value={stats?.overdueBooks || 0}
                icon={<Book className="text-red-500" size={24} />}
                bgColor="bg-gradient-to-br from-red-50 to-rose-50"
                error={statsError}
                retry={refetchStats}
              />
              <StatsCard
                title="Unpaid Fees"
                value={`$${(stats?.unpaidFees || 0).toLocaleString()}`}
                icon={<FiDollarSign className="text-orange-500" size={24} />}
                bgColor="bg-gradient-to-br from-orange-50 to-amber-50"
                error={statsError}
                retry={refetchStats}
              />
            </>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

// Enhanced Stats Card with error handling
const StatsCard = ({
  title,
  value,
  icon,
  bgColor = "bg-gray-100",
  error,
  retry,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  bgColor?: string;
  error?: any;
  retry?: () => void;
}) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-4 sm:p-6 flex items-center hover:shadow-xl transition-all"
  >
    {error ? (
      <div className="flex items-center justify-center w-full">
        <div className="text-center">
          <AlertTriangle className="text-red-500 mx-auto mb-2" size={24} />
          <p className="text-sm text-red-600 mb-2">Failed to load</p>
          {retry && (
            <Button size="sm" variant="outline" onClick={retry}>
              <FiRefreshCw className="mr-1" size={14} />
              Retry
            </Button>
          )}
        </div>
      </div>
    ) : (
      <>
        <div className={`${bgColor} p-3 rounded-lg mr-4`}>{icon}</div>
        <div className="flex-1">
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-xl sm:text-2xl font-semibold text-gray-800">{value}</p>
        </div>
      </>
    )}
  </motion.div>
);

// Chart Card Component
const ChartCard = ({
  title,
  icon,
  bgColor,
  buttonColor,
  url,
  loading,
  error,
  retry,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  bgColor: string;
  buttonColor: string;
  url: string;
  loading: boolean;
  error: any;
  retry?: () => void;
  children: React.ReactNode;
}) => (
  <div className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg overflow-hidden transition-all hover:shadow-xl transform hover:scale-[1.02]">
    <div className={`p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between ${bgColor}`}>
      <h2 className="text-lg font-semibold text-gray-800 flex items-center">
        {icon}
        <span className="ml-2">{title}</span>
      </h2>
      <div className="flex items-center space-x-2">
        {error && retry && (
          <Button size="sm" variant="outline" onClick={retry}>
            <FiRefreshCw size={14} />
          </Button>
        )}
        <Link href={url}>
          <Button size="sm" variant="ghost" className={buttonColor}>
            View All <FiMoreHorizontal className="ml-1" />
          </Button>
        </Link>
      </div>
    </div>
    <div className="p-4 sm:p-6">
      {error ? (
        <div className="text-center py-4">
          <AlertTriangle className="text-red-500 mx-auto mb-2" size={24} />
          <p className="text-sm text-red-600 mb-2">Failed to load</p>
          {retry && (
            <Button size="sm" variant="outline" onClick={retry}>
              <FiRefreshCw className="mr-1" size={14} />
              Retry
            </Button>
          )}
        </div>
      ) : loading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400"></div>
        </div>
      ) : (
        children
      )}
    </div>
  </div>
);

// Table Card Component
const TableCard = ({
  title,
  icon,
  bgColor,
  buttonColor,
  url,
  loading,
  error,
  retry,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  bgColor: string;
  buttonColor: string;
  url: string;
  loading: boolean;
  error: any;
  retry?: () => void;
  children: React.ReactNode;
}) => (
  <div className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg overflow-hidden transition-all hover:shadow-xl transform hover:scale-[1.02]">
    <div className={`p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between ${bgColor}`}>
      <h2 className="text-lg font-semibold text-gray-800 flex items-center">
        {icon}
        <span className="ml-2">{title}</span>
      </h2>
      <div className="flex items-center space-x-2">
        {error && retry && (
          <Button size="sm" variant="outline" onClick={retry}>
            <FiRefreshCw size={14} />
          </Button>
        )}
        <Link href={url}>
          <Button size="sm" variant="ghost" className={buttonColor}>
            View All <FiMoreHorizontal className="ml-1" />
          </Button>
        </Link>
      </div>
    </div>
    <div className="p-4 sm:p-6">
      {error ? (
        <div className="text-center py-4">
          <AlertTriangle className="text-red-500 mx-auto mb-2" size={24} />
          <p className="text-sm text-red-600 mb-2">Failed to load</p>
          {retry && (
            <Button size="sm" variant="outline" onClick={retry}>
              <FiRefreshCw className="mr-1" size={14} />
              Retry
            </Button>
          )}
        </div>
      ) : loading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400"></div>
        </div>
      ) : (
        children
      )}
    </div>
  </div>
);

// Quick Access Card Component
const QuickAccessCard = ({ 
  title, 
  icon, 
  bgColor, 
  textColor, 
  url 
}: {
  title: string;
  icon: React.ReactNode;
  bgColor: string;
  textColor: string;
  url: string;
}) => {
  return (
    <Link href={url}>
      <motion.div 
        whileHover={{ scale: 1.05 }}
        className={`${bgColor} rounded-xl p-4 text-center hover:shadow-lg transition-all cursor-pointer`}
      >
        <div className="flex justify-center mb-3">
          <div className={`${textColor}`}>{icon}</div>
        </div>
        <p className={`${textColor} font-medium text-sm`}>{title}</p>
      </motion.div>
    </Link>
  );
};

// Fee Status Badge Component
const FeeStatusBadge = ({ status }: { status: string }) => {
  let classes = "px-2 py-1 text-xs rounded-full font-medium ";

  if (status === "PAID") classes += "bg-emerald-100 text-emerald-700";
  else if (status === "PARTIAL") classes += "bg-blue-100 text-blue-700";
  else if (status === "UNPAID") classes += "bg-yellow-100 text-yellow-700";
  else if (status === "OVERDUE") classes += "bg-red-100 text-red-700";
  else classes += "bg-gray-100 text-gray-700";

  return <span className={classes}>{status}</span>;
};

export default DashboardImproved;
