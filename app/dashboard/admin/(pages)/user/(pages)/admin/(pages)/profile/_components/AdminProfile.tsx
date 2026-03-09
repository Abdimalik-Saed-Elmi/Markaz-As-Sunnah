"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Shield,
  Building2,
  MapPin,
  User,
  Edit,
  KeyRound,
  Activity,
} from "lucide-react";
import { format } from "date-fns";

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  GLOBAL_SUPER_ADMIN: "Global Super Admin",
  BRANCH_ADMIN: "Institution Admin",
  branchAdmin: "Institution Admin",
  hr: "HR",
};
const INSTITUTION_LABELS: Record<string, string> = {
  AL_MEHRAH: "Al-Mehrah",
  MARKAZ_AS_SUNNAH: "Markaz As-Sunnah",
  AL_IXSAAN: "Al-Ixsaan",
};

interface UserType {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  emailVerified?: string | null;
  image?: string | null;
  institution?: string | null;
  branch?: { id: string; name: string; type: string } | null;
}

interface AdminType {
  id: string;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  users?: UserType[];
}

export default function AdminProfile({ admin }: { admin: AdminType }) {
  const user = admin.users?.[0];
  const roleLabel = user?.role ? ROLE_LABELS[user.role] ?? user.role : "—";
  const institutionLabel = user?.institution
    ? INSTITUTION_LABELS[user.institution] ?? user.institution
    : null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Back button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/dashboard/admin/user/admin">
          <Button
            variant="outline"
            className="gap-2 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Admin List
          </Button>
        </Link>
        <Link href={`/dashboard/admin/user/admin/edit/${admin.id}`}>
          <Button className="gap-2 shrink-0">
            <Edit className="h-4 w-4" />
            Edit Profile
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Identity card */}
        <div className="lg:col-span-1">
          <Card className="overflow-hidden border-0 shadow-lg">
            <div className="h-28 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600" />
            <CardContent className="relative pt-0 pb-6">
              <div className="flex flex-col items-center -mt-14">
                <div className="w-28 h-28 rounded-full border-4 border-background bg-muted flex items-center justify-center text-2xl font-bold text-primary shadow-lg overflow-hidden">
                  {admin.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <h1 className="mt-4 text-xl font-bold text-foreground text-center">
                  {admin.name}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Admin since {format(new Date(admin.createdAt), "yyyy")}
                </p>
                <div className="mt-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                    <Shield className="h-3.5 w-3.5" />
                    {roleLabel}
                  </span>
                </div>
              </div>
              <div className="mt-6 space-y-3 border-t pt-4">
                {admin.email && (
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                    <a
                      href={`mailto:${admin.email}`}
                      className="text-foreground hover:underline truncate"
                    >
                      {admin.email}
                    </a>
                  </div>
                )}
                {admin.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                    <a
                      href={`tel:${admin.phone}`}
                      className="text-foreground hover:underline"
                    >
                      {admin.phone}
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>
                    Joined {format(new Date(admin.createdAt), "MMMM d, yyyy")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Details and role/institution */}
        <div className="lg:col-span-2 space-y-6">
          {/* Account & IDs */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <KeyRound className="h-4 w-4" />
                Account Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    User ID
                  </dt>
                  <dd className="mt-1 text-sm font-mono text-foreground break-all">
                    {user?.id ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Admin ID
                  </dt>
                  <dd className="mt-1 text-sm font-mono text-foreground break-all">
                    {admin.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Account Status
                  </dt>
                  <dd className="mt-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      Active
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Email Verified
                  </dt>
                  <dd className="mt-1">
                    <span
                      className={
                        user?.emailVerified
                          ? "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                      }
                    >
                      {user?.emailVerified ? "Verified" : "Not verified"}
                    </span>
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Last Updated
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">
                    {user
                      ? format(new Date(user.updatedAt), "PPpp")
                      : "—"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Role & institution (when applicable) */}
          {(institutionLabel || user?.branch) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Role & Assignment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      Role
                    </dt>
                    <dd className="mt-1 text-sm font-medium">{roleLabel}</dd>
                  </div>
                  {institutionLabel && (
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" />
                        Institution
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {institutionLabel}
                      </dd>
                    </div>
                  )}
                  {user?.branch && (
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        Branch
                      </dt>
                      <dd className="mt-1 text-sm font-medium">
                        {user.branch.name}
                      </dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}

          {/* Quick info for non–institution admins */}
          {!institutionLabel && !user?.branch && user?.role && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This account has the <strong className="text-foreground">{roleLabel}</strong> role
                  {user.role === "hr"
                    ? " and can manage staff across all institutions."
                    : user.role === "admin" || user.role === "GLOBAL_SUPER_ADMIN"
                    ? " and can access all institutions and settings."
                    : "."}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
