"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, BookOpen, Calendar, ClipboardList, BarChart3, FileText, CheckCircle2, XCircle, Clock } from "lucide-react";
import Link from "next/link";
import Loading from "@/app/loading";
import { Badge } from "@/components/ui/badge";

export default function ParentChildProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: student, isLoading, error } = useQuery({
    queryKey: ["parent-child", id],
    queryFn: async () => {
      const res = await axios.get(`${API}/parent/children/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const { data: attendanceStats } = useQuery({
    queryKey: ["parent-child-attendance-stats", id],
    queryFn: async () => {
      const res = await axios.get(`${API}/parent/children/${id}/attendance/stats`);
      return res.data;
    },
    enabled: !!id,
  });

  const { data: attendanceRecords } = useQuery({
    queryKey: ["parent-child-attendance", id],
    queryFn: async () => {
      const res = await axios.get(`${API}/parent/children/${id}/attendance`);
      return res.data;
    },
    enabled: !!id,
  });

  const { data: exams } = useQuery({
    queryKey: ["parent-child-exams", id],
    queryFn: async () => {
      const res = await axios.get(`${API}/parent/children/${id}/exams`);
      return res.data;
    },
    enabled: !!id,
  });

  const { data: results } = useQuery({
    queryKey: ["parent-child-results", id],
    queryFn: async () => {
      const res = await axios.get(`${API}/parent/children/${id}/results`);
      return res.data;
    },
    enabled: !!id,
  });

  if (isLoading) return <Loading />;
  if (error || !student) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => router.push("/dashboard/parent")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">Student not found or you do not have access to view this profile.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const classrooms = student.studentClassroom ?? [];
  const recentAttendance = Array.isArray(attendanceRecords) ? attendanceRecords.slice(0, 10) : [];
  const examList = Array.isArray(exams) ? exams : [];
  const upcomingExams = examList.filter((e: { status: string }) => e.status === "upcoming");
  const recentExams = examList.filter((e: { status: string }) => e.status === "completed").slice(0, 5);
  const resultsList = Array.isArray(results) ? results : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/parent">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            {student.firstName} {student.lastName}
            {student.studentId && (
              <span className="text-sm font-normal text-muted-foreground">({student.studentId})</span>
            )}
          </CardTitle>
          <CardDescription>Student profile</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Date of birth</p>
              <p className="font-medium">
                {student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : "—"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Gender</p>
              <p className="font-medium">{student.gender ?? "—"}</p>
            </div>
            {student.email && (
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{student.email}</p>
              </div>
            )}
          </div>

          {classrooms.length > 0 && (
            <div>
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <BookOpen className="w-4 h-4" /> Class / Grade
              </h4>
              <ul className="space-y-1">
                {classrooms.map((sc: any, idx: number) => (
                  <li key={sc.id ?? `sc-${idx}`}>
                    {sc.classroom?.className ?? "—"} — {sc.classroom?.grade?.gradeName ?? "—"}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attendance summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Attendance
          </CardTitle>
          <CardDescription>Attendance summary and recent records</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {attendanceStats ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-lg border p-3">
                <p className="text-sm text-muted-foreground">Attendance rate</p>
                <p className="text-2xl font-semibold">{Number(attendanceStats.attendanceRate ?? 0).toFixed(0)}%</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-sm text-muted-foreground">Present</p>
                <p className="text-2xl font-semibold text-green-600">{attendanceStats.presentDays ?? 0}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-sm text-muted-foreground">Absent</p>
                <p className="text-2xl font-semibold text-red-600">{attendanceStats.absentDays ?? 0}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-sm text-muted-foreground">Late / Excused</p>
                <p className="text-2xl font-semibold">{(Number(attendanceStats.lateDays ?? 0) + Number(attendanceStats.excusedDays ?? 0))}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No attendance data yet.</p>
          )}
          {recentAttendance.length > 0 && (
            <div>
              <h4 className="font-medium mb-2">Recent attendance</h4>
              <ul className="space-y-1 text-sm">
                {recentAttendance.map((r: { id: string; date: string; status: string; classroom?: { className?: string } }, idx: number) => (
                  <li key={r.id ?? `att-${idx}`} className="flex items-center justify-between py-1 border-b last:border-0">
                    <span>{new Date(r.date).toLocaleDateString()}</span>
                    <span>{r.classroom?.className ?? "—"}</span>
                    <Badge variant={r.status === "PRESENT" ? "default" : r.status === "ABSENT" ? "destructive" : "secondary"}>
                      {r.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exams */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5" />
            Exams
          </CardTitle>
          <CardDescription>Upcoming and recent exams</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {upcomingExams.length > 0 && (
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Upcoming
              </h4>
              <ul className="space-y-2">
                {upcomingExams.map((e: { id: string; name: string; examDate: string; examType?: { name?: string } }) => (
                  <li key={e.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{e.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {e.examType?.name ?? "Exam"} · {new Date(e.examDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="outline">Upcoming</Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {recentExams.length > 0 && (
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Recent completed
              </h4>
              <ul className="space-y-2">
                {recentExams.map((e: { id: string; name: string; examDate: string; completedSubjects: number; totalSubjects: number; examType?: { name?: string } }) => (
                  <li key={e.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{e.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {e.examType?.name ?? "Exam"} · {new Date(e.examDate).toLocaleDateString()} · {e.completedSubjects}/{e.totalSubjects} subjects
                      </p>
                    </div>
                    <Badge variant="secondary">Completed</Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {examList.length === 0 && <p className="text-sm text-muted-foreground">No exams found.</p>}
        </CardContent>
      </Card>

      {/* Exam results / Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Exam results & reports
          </CardTitle>
          <CardDescription>Grades and scores by subject</CardDescription>
        </CardHeader>
        <CardContent>
          {resultsList.length > 0 ? (
            <ul className="space-y-2">
              {resultsList.map((r: {
                id: string;
                score: number | null;
                examSubject?: {
                  passingScore?: number;
                  classroomSubject?: { subject?: { subjectName?: string } };
                  examClassroom?: { exam?: { name?: string; examType?: { name?: string } } };
                };
                submittedAt?: string;
              }) => {
                const subjectName = r.examSubject?.classroomSubject?.subject?.subjectName ?? "—";
                const examName = r.examSubject?.examClassroom?.exam?.name ?? "—";
                const examType = r.examSubject?.examClassroom?.exam?.examType?.name ?? "";
                const passingScore = r.examSubject?.passingScore ?? 0;
                const passed = (r.score ?? 0) >= passingScore;
                return (
                  <li key={r.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{subjectName}</p>
                      <p className="text-sm text-muted-foreground">{examName} {examType && `· ${examType}`}</p>
                      {r.submittedAt && (
                        <p className="text-xs text-muted-foreground">{new Date(r.submittedAt).toLocaleDateString()}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{r.score ?? "—"}</span>
                      {passed ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No exam results yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
