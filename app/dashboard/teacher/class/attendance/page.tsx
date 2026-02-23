"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Users } from "lucide-react";
import Link from "next/link";

interface TeacherClass {
  id: string;
  classroomId: string;
  classroom: {
    id: string;
    name: string;
    grade: { id: string; name: string };
    totalStudents: number;
  };
  subject: { id: string; name: string; code: string };
}

export default function TeacherClassAttendancePage() {
  const { data: classes, isLoading } = useQuery({
    queryKey: ["teacher-classes"],
    queryFn: async (): Promise<TeacherClass[]> => {
      const response = await axios.get(`${API}/teacher/classes`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) return <Loading />;

  // Dedupe by classroom so we show one card per classroom (teacher may have multiple subjects in same class)
  const byClassroom = new Map<string, TeacherClass>();
  classes?.forEach((cls) => {
    if (!byClassroom.has(cls.classroomId)) {
      byClassroom.set(cls.classroomId, cls);
    }
  });
  const classList = Array.from(byClassroom.values());

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/teacher">
          <Button variant="outline" size="sm">Back to Dashboard</Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Take Attendance</h1>
          <p className="text-gray-600 mt-1">Select a class to mark attendance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classList.length > 0 ? (
          classList.map((cls) => (
            <Card key={cls.classroomId} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{cls.classroom.name}</CardTitle>
                <CardDescription>Grade {cls.classroom.grade.name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    {cls.classroom.totalStudents} students
                  </span>
                </div>
                <Link href={`/dashboard/teacher/class/${cls.classroomId}/attendance`}>
                  <Button variant="default" size="sm" className="w-full">
                    <Clock className="h-4 w-4 mr-2" />
                    Take Attendance
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No classes assigned</h3>
            <p className="text-gray-600">You have no classes to take attendance for.</p>
          </div>
        )}
      </div>
    </div>
  );
}
