"use client";

import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import Loading from "@/app/loading";

interface ChildSummary {
  id: string;
  firstName: string;
  lastName: string;
  studentId?: string | null;
  studentClassroom?: Array<{
    classroom: { className: string; grade: { gradeName: string } | null } | null;
  }>;
}

export default function ParentDashboardPage() {
  const { data: children, isLoading, error } = useQuery({
    queryKey: ["parent-children"],
    queryFn: async (): Promise<ChildSummary[]> => {
      const res = await axios.get<{ data?: ChildSummary[] }>(`${API}/parent/children`);
      const raw = res.data?.data ?? res.data;
      return Array.isArray(raw) ? raw : [];
    },
    retry: 1,
  });

  const list = Array.isArray(children) ? children : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Parent Dashboard</h1>
        <p className="text-gray-600 mt-1">View your children and their progress</p>
      </div>

      {isLoading ? (
        <Loading />
      ) : error ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600 mb-2">
              Unable to load your children. You may not have any linked students yet, or the service is temporarily unavailable.
            </p>
            <p className="text-sm text-muted-foreground" dir="rtl" lang="ar">
              تعذر تحميل بيانات أبنائك. قد لا يكون لديك طلاب مرتبطين بعد، أو الخدمة غير متاحة مؤقتاً.
            </p>
            <p className="text-sm text-gray-500 mt-4">If the problem persists, contact the school administration.</p>
            <p className="text-xs text-muted-foreground" dir="rtl" lang="ar">إذا استمرت المشكلة، تواصل مع إدارة المدرسة.</p>
          </CardContent>
        </Card>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No children linked</h3>
            <p className="text-sm text-muted-foreground" dir="rtl" lang="ar">لا يوجد أبناء مرتبطين</p>
            <p className="text-gray-600 mt-4">
              Your account does not have any linked students yet. Please contact the school to link your children.
            </p>
            <p className="text-sm text-muted-foreground mt-2" dir="rtl" lang="ar">حسابك لا يضم طلاباً مرتبطين بعد. يرجى التواصل مع المدرسة لربط أبنائك.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Children</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{list.length}</div>
                <p className="text-xs text-muted-foreground">Linked students</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>My Children</CardTitle>
              <CardDescription>Click a child to view profile and progress</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {list.map((child) => (
                  <li key={child.id}>
                    <Link href={`/dashboard/parent/children/${child.id}`}>
                      <Button variant="outline" className="w-full justify-between">
                        <span>
                          {child.firstName} {child.lastName}
                          {child.studentId && (
                            <span className="text-muted-foreground ml-2">({child.studentId})</span>
                          )}
                        </span>
                        <span className="text-sm text-muted-foreground">View →</span>
                      </Button>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
