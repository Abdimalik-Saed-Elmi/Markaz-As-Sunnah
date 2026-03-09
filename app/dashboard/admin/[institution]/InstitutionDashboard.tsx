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
  CalendarDays,
  ChevronRight,
  BarChart4,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { INSTITUTION_LABEL_KEYS, INSTITUTION_DASHBOARD_VARIANT, pathForAdminInstitution } from "@/lib/institutions";
import type { InstitutionSlug, InstitutionDashboardVariant } from "@/lib/institutions";
import { cn } from "@/lib/utils";

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalSubjects: number;
  attendanceToday: number;
  overdueBooks: number;
  upcomingExams: number;
}

const QUICK_LINK_KEYS = [
  "manageStudents",
  "manageTeachers",
  "classrooms",
  "academicPeriod",
  "manageSubject",
  "bookInventory",
  "manageExams",
] as const;

/** Subtle visual identity per institution (same layout, different accent). */
const VARIANT_THEME: Record<
  InstitutionDashboardVariant,
  {
    headerAccent: string;
    statIconBg: string;
    statIconStudents: string;
    statIconTeachers: string;
    statIconClasses: string;
    statIconAttendance: string;
    quickLinkBorder: string;
    quickLinkHover: string;
  }
> = {
  school: {
    headerAccent: "border-l-4 border-l-blue-500 bg-blue-50/30 dark:bg-blue-950/20",
    statIconBg: "bg-blue-500/10",
    statIconStudents: "text-blue-600 dark:text-blue-400",
    statIconTeachers: "text-green-600 dark:text-green-400",
    statIconClasses: "text-amber-600 dark:text-amber-400",
    statIconAttendance: "text-violet-600 dark:text-violet-400",
    quickLinkBorder: "border-l-4 border-l-blue-500",
    quickLinkHover: "hover:border-blue-200 hover:bg-blue-50/50 dark:hover:bg-blue-950/30",
  },
  dugsi: {
    headerAccent: "border-l-4 border-l-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20",
    statIconBg: "bg-emerald-500/10",
    statIconStudents: "text-emerald-600 dark:text-emerald-400",
    statIconTeachers: "text-teal-600 dark:text-teal-400",
    statIconClasses: "text-amber-600 dark:text-amber-400",
    statIconAttendance: "text-violet-600 dark:text-violet-400",
    quickLinkBorder: "border-l-4 border-l-emerald-500",
    quickLinkHover: "hover:border-emerald-200 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30",
  },
  university: {
    headerAccent: "border-l-4 border-l-indigo-500 bg-indigo-50/30 dark:bg-indigo-950/20",
    statIconBg: "bg-indigo-500/10",
    statIconStudents: "text-indigo-600 dark:text-indigo-400",
    statIconTeachers: "text-slate-600 dark:text-slate-400",
    statIconClasses: "text-amber-600 dark:text-amber-400",
    statIconAttendance: "text-violet-600 dark:text-violet-400",
    quickLinkBorder: "border-l-4 border-l-indigo-500",
    quickLinkHover: "hover:border-indigo-200 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30",
  },
};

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
  const variant = INSTITUTION_DASHBOARD_VARIANT[slug];
  const theme = VARIANT_THEME[variant];
  const label = (key: string) => t(`institutionDashboardLabels.${variant}.${key}`);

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
    { labelKey: QUICK_LINK_KEYS[0], url: "/student", icon: GraduationCap },
    { labelKey: QUICK_LINK_KEYS[1], url: "/teacher", icon: Users },
    { labelKey: QUICK_LINK_KEYS[2], url: "/class/classroom", icon: School },
    { labelKey: QUICK_LINK_KEYS[3], url: "/academic/period", icon: CalendarDays, descriptionKey: "dashboard.academicPeriodDescription" },
    { labelKey: QUICK_LINK_KEYS[4], url: "/class/subject", icon: BookOpen },
    { labelKey: QUICK_LINK_KEYS[5], url: "/library", icon: Library },
    { labelKey: QUICK_LINK_KEYS[6], url: "/academic/exam", icon: Calendar },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-border/60 p-4 sm:p-5 shadow-sm",
          theme.headerAccent
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-shrink-0 flex items-center justify-center rounded-xl bg-background/80 p-2 border border-border/50">
            <Image
              src="/logo.png"
              alt={institutionName}
              width={80}
              height={80}
              className="object-contain"
              priority
              sizes="80px"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
              <BarChart4 className="h-4 w-4" />
              <span>{label("sectionTitle")}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight mt-1">{institutionName}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {label("headerSubtitle")}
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
              label={label("totalStudents")}
              value={stats?.totalStudents ?? 0}
              icon={<GraduationCap className={cn("h-5 w-5", theme.statIconStudents)} />}
              iconBg={theme.statIconBg}
            />
            <StatCard
              key="teachers"
              label={label("totalTeachers")}
              value={stats?.totalTeachers ?? 0}
              icon={<Users className={cn("h-5 w-5", theme.statIconTeachers)} />}
              iconBg={theme.statIconBg}
            />
            <StatCard
              key="classes"
              label={label("totalClasses")}
              value={stats?.totalClasses ?? 0}
              icon={<School className={cn("h-5 w-5", theme.statIconClasses)} />}
              iconBg={theme.statIconBg}
            />
            <StatCard
              key="attendance"
              label={label("todaysAttendance")}
              value={`${stats?.attendanceToday ?? 0}%`}
              icon={<Calendar className={cn("h-5 w-5", theme.statIconAttendance)} />}
              iconBg={theme.statIconBg}
            />
          </>
        )}
      </div>

      {/* Quick links */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">{t("dashboard.quickLinks")}</CardTitle>
          <p className="text-sm text-muted-foreground mt-0.5">
            {label("quickLinksIntro")}
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              const url = pathForAdminInstitution(slug, item.url);
              return (
                <Link key={item.url} href={url}>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={cn(
                      "flex items-center justify-between rounded-lg border border-border/80 p-4 transition-colors",
                      theme.quickLinkBorder,
                      theme.quickLinkHover
                    )}
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center gap-3">
                        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", theme.statIconBg)}>
                          <Icon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <span className="font-medium">{label(item.labelKey)}</span>
                      </div>
                      {"descriptionKey" in item && item.descriptionKey && (
                        <p className="text-xs text-muted-foreground pl-[52px]">{t(item.descriptionKey)}</p>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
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
  iconBg = "bg-muted",
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{value}</p>
            </div>
            <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", iconBg)}>
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
