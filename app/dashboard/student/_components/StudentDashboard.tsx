"use client";

import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  GraduationCap,
  Award,
  BookOpen,
  Clock,
  CheckCircle,
  TrendingUp,
  ClipboardList,
  Activity,
  AlertCircle,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import { BilingualText } from "@/components/ui/BilingualText";

interface StudentProfile {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  studentId?: string;
  admissionDate: string;
  status?: string;
  profilePicture?: string;
  profilePictureId?: string;
  studentClassroom: Array<{
    classroom: {
      className: string;
      grade: { gradeName: string };
    };
  }>;
}

interface DashboardStats {
  totalExams: number;
  completedExams: number;
  averageScore: number;
  attendanceRate: number;
  upcomingExams: number;
  pendingAssignments: number;
  subjectsCount: number;
}

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  status: string;
}

const LABELS = {
  studentDashboard: { en: "Student Dashboard", ar: "لوحة تحكم الطالب" },
  welcomeBack: { en: "Welcome back", ar: "مرحباً بعودتك" },
  academicJourney: { en: "Your academic journey at a glance", ar: "رحلةك الأكاديمية في لمحة" },
  failedToLoad: { en: "Failed to load dashboard data", ar: "فشل تحميل بيانات لوحة التحكم" },
  tryAgain: { en: "Please try again later or contact support.", ar: "يرجى المحاولة لاحقاً أو الاتصال بالدعم." },
  attendance: { en: "Attendance", ar: "الحضور" },
  attendanceRate: { en: "Attendance rate this year", ar: "نسبة الحضور لهذه السنة" },
  exams: { en: "Exams", ar: "الامتحانات" },
  completedExams: { en: "Exams completed", ar: "امتحانات مكتملة" },
  averageScore: { en: "Average score", ar: "متوسط الدرجات" },
  upcomingExams: { en: "Upcoming exams", ar: "الامتحانات القادمة" },
  subjects: { en: "Subjects", ar: "المواد" },
  recentActivity: { en: "Recent Activity", ar: "النشاط الأخير" },
  noActivity: { en: "No recent activity", ar: "لا يوجد نشاط حديث" },
  personalInfo: { en: "Personal Information", ar: "معلومات شخصية" },
  academicInfo: { en: "Academic Information", ar: "معلومات أكاديمية" },
  studentId: { en: "Student ID", ar: "رقم الطالب" },
  fullName: { en: "Full Name", ar: "الاسم الكامل" },
  gender: { en: "Gender", ar: "الجنس" },
  dateOfBirth: { en: "Date of Birth", ar: "تاريخ الميلاد" },
  phone: { en: "Phone", ar: "الهاتف" },
  email: { en: "Email", ar: "البريد الإلكتروني" },
  branch: { en: "Branch", ar: "الفرع" },
  class: { en: "Class", ar: "الصف" },
  admissionDate: { en: "Admission Date", ar: "تاريخ القبول" },
  status: { en: "Status", ar: "الحالة" },
  activeStudent: { en: "Active Student", ar: "طالب نشط" },
  notAssigned: { en: "Not assigned", ar: "غير معيّن" },
  notProvided: { en: "Not provided", ar: "غير متوفر" },
  active: { en: "Active", ar: "نشط" },
};

const StudentDashboard = () => {
  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
  } = useQuery<StudentProfile>({
    queryKey: ["student-profile"],
    queryFn: async () => {
      const response = await axios.get(`${API}/student/profile`);
      return response.data;
    },
    retry: 1,
  });

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["student-dashboard-stats"],
    queryFn: async () => {
      const response = await axios.get(`${API}/student/dashboard/stats`);
      return response.data;
    },
    retry: 1,
  });

  const { data: activities = [], isLoading: activitiesLoading } = useQuery<ActivityItem[]>({
    queryKey: ["student-dashboard-activities"],
    queryFn: async () => {
      const response = await axios.get(`${API}/student/dashboard/activities`);
      return response.data ?? [];
    },
    retry: 1,
  });

  const getInitials = (firstName: string, lastName: string) =>
    `${(firstName || "").charAt(0)}${(lastName || "").charAt(0)}`.toUpperCase();

  const formatDate = (dateString: string) =>
    dateString
      ? new Date(dateString).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "";

  const isLoading = profileLoading;
  const isError = profileError;

  if (isLoading) {
    return <Loading />;
  }

  if (isError || !profile) {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-amber-600 mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            <BilingualText en={LABELS.failedToLoad.en} ar={LABELS.failedToLoad.ar} as="span" />
          </h2>
          <p className="text-sm text-gray-600">
            <BilingualText en={LABELS.tryAgain.en} ar={LABELS.tryAgain.ar} as="span" />
          </p>
        </div>
      </div>
    );
  }

  const safeStats = stats ?? {
    totalExams: 0,
    completedExams: 0,
    averageScore: 0,
    attendanceRate: 0,
    upcomingExams: 0,
    pendingAssignments: 0,
    subjectsCount: 0,
  };
  const recentActivities = Array.isArray(activities) ? activities.slice(0, 5) : [];

  return (
    <div className="space-y-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-[#28a745] mb-2">
          <BilingualText en={LABELS.welcomeBack.en + ", " + (profile?.firstName ?? "") + "!"} ar={LABELS.welcomeBack.ar + "، " + (profile?.firstName ?? "") + "!"} as="span" />
        </h1>
        <p className="text-gray-600 text-lg">
          <BilingualText en={LABELS.academicJourney.en} ar={LABELS.academicJourney.ar} as="span" />
        </p>
      </div>

      {/* Academic summary cards (no financial metrics) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  <BilingualText en={LABELS.attendance.en} ar={LABELS.attendance.ar} as="span" />
                </p>
                <p className="text-2xl font-bold text-[#28a745]">
                  {statsLoading ? "—" : `${Math.round(safeStats.attendanceRate)}%`}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#28a745] rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              <BilingualText en={LABELS.attendanceRate.en} ar={LABELS.attendanceRate.ar} as="span" />
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  <BilingualText en={LABELS.completedExams.en} ar={LABELS.completedExams.ar} as="span" />
                </p>
                <p className="text-2xl font-bold text-[#28a745]">
                  {statsLoading ? "—" : safeStats.completedExams}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#28a745] rounded-xl flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              <BilingualText en={LABELS.averageScore.en} ar={LABELS.averageScore.ar} as="span" />{" "}
              {statsLoading ? "—" : safeStats.averageScore.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  <BilingualText en={LABELS.upcomingExams.en} ar={LABELS.upcomingExams.ar} as="span" />
                </p>
                <p className="text-2xl font-bold text-[#28a745]">
                  {statsLoading ? "—" : safeStats.upcomingExams}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#28a745] rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  <BilingualText en={LABELS.subjects.en} ar={LABELS.subjects.ar} as="span" />
                </p>
                <p className="text-2xl font-bold text-[#28a745]">
                  {statsLoading ? "—" : safeStats.subjectsCount}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#28a745] rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile card */}
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
            <CardContent className="p-8">
              <div className="text-center">
                <Avatar className="w-32 h-32 border-4 border-white shadow-xl mx-auto">
                  <AvatarImage src={profile.profilePicture ?? profile.profilePictureId ?? undefined} />
                  <AvatarFallback className="text-3xl font-bold bg-[#28a745] text-white">
                    {getInitials(profile.firstName, profile.lastName)}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-bold text-gray-900 mt-4">
                  {profile.firstName} {profile.lastName}
                </h2>
                <p className="text-gray-600 text-sm">{profile.email ?? LABELS.notProvided.en}</p>
                <div className="flex justify-center gap-2 mt-4 flex-wrap">
                  <Badge className="bg-[#28a745] text-white">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    <BilingualText en={LABELS.activeStudent.en} ar={LABELS.activeStudent.ar} as="span" />
                  </Badge>
                  <Badge variant="outline" className="border-[#28a745] text-[#28a745]">
                    {profile.studentClassroom?.[0]?.classroom.grade.gradeName ?? LABELS.notAssigned.en}{" "}
                    <BilingualText en={LABELS.branch.en} ar={LABELS.branch.ar} as="span" />
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                    <BookOpen className="w-5 h-5 text-[#28a745] mx-auto mb-1" />
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.subjects.en} ar={LABELS.subjects.ar} as="span" /></p>
                    <p className="text-lg font-bold text-gray-900">{safeStats.subjectsCount}</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                    <TrendingUp className="w-5 h-5 text-[#28a745] mx-auto mb-1" />
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.averageScore.en} ar={LABELS.averageScore.ar} as="span" /></p>
                    <p className="text-lg font-bold text-gray-900">{safeStats.averageScore.toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Personal info */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-xl">
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-[#28a745]" />
                <BilingualText en={LABELS.personalInfo.en} ar={LABELS.personalInfo.ar} as="span" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <Award className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.studentId.en} ar={LABELS.studentId.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{profile.studentId ?? LABELS.notAssigned.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <User className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.fullName.en} ar={LABELS.fullName.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{profile.firstName} {profile.lastName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <Calendar className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.dateOfBirth.en} ar={LABELS.dateOfBirth.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{formatDate(profile.dateOfBirth)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <Mail className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.email.en} ar={LABELS.email.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{profile.email ?? LABELS.notProvided.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <Phone className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.phone.en} ar={LABELS.phone.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{profile.phone ?? LABELS.notProvided.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm md:col-span-2">
                  <MapPin className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600">Residential address</p>
                    <p className="font-medium text-gray-900">{profile.address ?? "—"}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Academic info */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-xl">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#28a745]" />
                <BilingualText en={LABELS.academicInfo.en} ar={LABELS.academicInfo.ar} as="span" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <GraduationCap className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.branch.en} ar={LABELS.branch.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{profile.studentClassroom?.[0]?.classroom.grade.gradeName ?? LABELS.notAssigned.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <BookOpen className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.class.en} ar={LABELS.class.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{profile.studentClassroom?.[0]?.classroom.className ?? LABELS.notAssigned.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <Clock className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.admissionDate.en} ar={LABELS.admissionDate.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{formatDate(profile.admissionDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                  <CheckCircle className="w-5 h-5 text-[#28a745]" />
                  <div>
                    <p className="text-xs text-gray-600"><BilingualText en={LABELS.status.en} ar={LABELS.status.ar} as="span" /></p>
                    <p className="font-medium text-gray-900">{profile.status ?? LABELS.active.en}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent activity */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-xl">
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#28a745]" />
                <BilingualText en={LABELS.recentActivity.en} ar={LABELS.recentActivity.ar} as="span" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {activitiesLoading ? (
                <p className="text-sm text-gray-500"><BilingualText en="Loading..." ar="جاري التحميل..." as="span" /></p>
              ) : recentActivities.length === 0 ? (
                <p className="text-sm text-gray-500">
                  <BilingualText en={LABELS.noActivity.en} ar={LABELS.noActivity.ar} as="span" />
                </p>
              ) : (
                <ul className="space-y-3">
                  {recentActivities.map((activity) => (
                    <li key={activity.id} className="flex items-start gap-3 p-3 bg-white rounded-lg shadow-sm">
                      <ClipboardList className="w-4 h-4 text-[#28a745] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                        <p className="text-xs text-gray-500">{activity.description}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
