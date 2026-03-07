"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  GraduationCap,
  Users,
  School,
  BookOpen,
  Library,
  Calendar,
  ChevronRight,
  BarChart4,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { INSTITUTION_LABEL_KEYS } from "@/lib/institutions";
import { pathForAdminInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalSubjects: number;
  attendanceToday: number;
  overdueBooks: number;
  upcomingExams: number;
}

export function InstitutionDashboard({
  slug,
  branchId,
}: {
  slug: InstitutionSlug;
  branchId: string;
}) {
  const { t } = useLanguage();
  const titleKey = INSTITUTION_LABEL_KEYS[slug];
  const institutionName = t(titleKey);

  const { data: stats, isLoading } = useQuery({
    queryKey: ["institution-dashboard-stats", slug, branchId],
    queryFn: async () => {
      const res = await axios.get(
        `${API}/admin/dashboard/stats?branchId=${encodeURIComponent(branchId)}`
      );
      return res.data as DashboardStats;
    },
    staleTime: 2 * 60 * 1000,
  });

  const quickLinks = [
    { labelKey: "sidebar.manageStudents", url: "/student", icon: GraduationCap },
    { labelKey: "sidebar.manageTeachers", url: "/teacher", icon: Users },
    { labelKey: "sidebar.classrooms", url: "/class/classroom", icon: School },
    { labelKey: "sidebar.manageSubject", url: "/class/subject", icon: BookOpen },
    { labelKey: "sidebar.bookInventory", url: "/library", icon: Library },
    { labelKey: "sidebar.manageExams", url: "/academic/exam", icon: Calendar },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-shrink-0 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt={institutionName}
              width={112}
              height={112}
              className="object-contain"
              priority
              sizes="112px"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <BarChart4 className="h-4 w-4" />
              <span>{t("dashboard.institutionDashboard")}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight mt-1">{institutionName}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {t("dashboard.institutionOnlyData")}
            </p>
          </div>
        </div>
      </motion.header>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }, (_, i) => (
            <Card key={`skeleton-${i}`} className="animate-pulse">
              <CardContent className="pt-6">
                <div className="h-4 bg-muted rounded w-24 mb-2" />
                <div className="h-8 bg-muted rounded w-12" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              key="students"
              label={t("dashboardStats.totalStudents")}
              value={stats?.totalStudents ?? 0}
              icon={<GraduationCap className="h-5 w-5 text-blue-500" />}
            />
            <StatCard
              key="teachers"
              label={t("dashboardStats.totalTeachers")}
              value={stats?.totalTeachers ?? 0}
              icon={<Users className="h-5 w-5 text-green-500" />}
            />
            <StatCard
              key="classes"
              label={t("dashboardStats.totalClasses")}
              value={stats?.totalClasses ?? 0}
              icon={<School className="h-5 w-5 text-amber-500" />}
            />
            <StatCard
              key="attendance"
              label={t("dashboardStats.todaysAttendance")}
              value={`${stats?.attendanceToday ?? 0}%`}
              icon={<Calendar className="h-5 w-5 text-purple-500" />}
            />
          </>
        )}
      </div>

      {/* Quick links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("dashboard.quickLinks")}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("dashboard.manageInstitutionSections")}
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              const url = pathForAdminInstitution(slug, item.url);
              return (
                <Link key={item.url} href={url}>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <span className="font-medium">{t(item.labelKey)}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold mt-1">{value}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
