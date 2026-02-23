"use client";

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  Users, 
  GraduationCap,
  Clock
} from 'lucide-react';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';
import Link from 'next/link';

interface TeacherClass {
  id: string;
  classroomId: string;
  subjectId: string;
  teacherId: string;
  status: string;
  classroom: {
    id: string;
    name: string;
    grade: {
      id: string;
      name: string;
    };
    totalStudents: number;
  };
  subject: {
    id: string;
    name: string;
    code: string;
  };
}

const TeacherClasses = () => {
  const { data: classes, isLoading } = useQuery({
    queryKey: ['teacher-classes'],
    queryFn: async (): Promise<TeacherClass[]> => {
      const response = await axios.get(`${API}/teacher/classes`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Classes</h1>
          <p className="text-gray-600 mt-1">View your assigned classes and subjects.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classes?.reduce((acc, cls) => acc + cls.classroom.totalStudents, 0) || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subjects</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(classes?.map(cls => cls.subject.id) || []).size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes && classes.length > 0 ? (
          classes.map((cls) => (
            <Card key={cls.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{cls.classroom.name}</CardTitle>
                    <CardDescription>
                      Branch {cls.classroom.grade.name}
                    </CardDescription>
                  </div>
                  <Badge variant={cls.status === 'ACTIVE' ? 'default' : 'secondary'}>
                    {cls.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">{cls.subject.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {cls.subject.code}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    {cls.classroom.totalStudents} students
                  </span>
                </div>

                <div className="flex gap-2 pt-2">
                  <Link href={`/dashboard/teacher/class/${cls.classroomId}/attendance`}>
                    <Button variant="outline" size="sm" className="w-full">
                      <Clock className="h-4 w-4 mr-1" />
                      Attendance
                    </Button>
                  </Link>
                  <Link href={`/dashboard/teacher/exam?class=${cls.classroomId}`}>
                    <Button variant="default" size="sm" className="w-full">
                      <BookOpen className="h-4 w-4 mr-1" />
                      Exams
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No classes assigned</h3>
            <p className="text-gray-600">You haven&apos;t been assigned to any classes yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherClasses; 