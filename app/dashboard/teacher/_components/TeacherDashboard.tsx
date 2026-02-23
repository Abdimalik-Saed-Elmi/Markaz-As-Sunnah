"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BookOpen, 
  GraduationCap, 
  ClipboardList, 
  Calendar, 
  Users, 
  TrendingUp,
  Clock,
  AlertCircle,
  Plus,
  Eye
} from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';

interface DashboardStats {
  totalClasses: number;
  totalStudents: number;
  upcomingExams: number;
  pendingAssignments: number;
  todayAttendance: number;
  averageAttendance: number;
}

interface RecentActivity {
  id: string;
  type: 'exam' | 'assignment' | 'attendance' | 'grade';
  title: string;
  description: string;
  timestamp: string;
  status: 'pending' | 'completed' | 'overdue';
}

const defaultStats: DashboardStats = {
  totalClasses: 0,
  totalStudents: 0,
  upcomingExams: 0,
  pendingAssignments: 0,
  todayAttendance: 0,
  averageAttendance: 0,
};

const TeacherDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['teacher-dashboard-stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const response = await axios.get(`${API}/teacher/dashboard/stats`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const { data: recentActivities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['teacher-recent-activities'],
    queryFn: async (): Promise<RecentActivity[]> => {
      const response = await axios.get(`${API}/teacher/dashboard/activities`);
      return response.data;
    },
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });

  const safeStats = stats ?? defaultStats;
  const safeActivities = recentActivities ?? [];

  if (statsLoading || activitiesLoading) {
    return <Loading />;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'overdue': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'exam': return <ClipboardList className="h-4 w-4" />;
      case 'assignment': return <BookOpen className="h-4 w-4" />;
      case 'attendance': return <Users className="h-4 w-4" />;
      case 'grade': return <TrendingUp className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/teacher/class">
            <Button variant="outline">
              <BookOpen className="h-4 w-4 mr-2" />
              My Classes
            </Button>
          </Link>
          <Link href="/dashboard/teacher/exam/grading">
            <Button>
              <ClipboardList className="h-4 w-4 mr-2" />
              Grade Exams
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{safeStats.totalClasses}</div>
            <p className="text-xs text-gray-500 mt-1">Active classes this semester</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Students</CardTitle>
            <GraduationCap className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{safeStats.totalStudents}</div>
            <p className="text-xs text-gray-500 mt-1">Students across all classes</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Upcoming Exams</CardTitle>
            <ClipboardList className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{safeStats.upcomingExams}</div>
            <p className="text-xs text-gray-500 mt-1">Exams in next 7 days</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Today&apos;s Attendance</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{safeStats.todayAttendance}%</div>
            <p className="text-xs text-gray-500 mt-1">Average attendance today</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Quick Actions
            </CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Link href="/dashboard/teacher/class/attendance">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Take Attendance
                </Button>
              </Link>
              <Link href="/dashboard/teacher/exam/add">
                <Button variant="outline" className="w-full justify-start">
                  <ClipboardList className="h-4 w-4 mr-2" />
                  Create Exam
                </Button>
              </Link>
              <Link href="/dashboard/teacher/assignment/add">
                <Button variant="outline" className="w-full justify-start">
                  <BookOpen className="h-4 w-4 mr-2" />
                  New Assignment
                </Button>
              </Link>
              <Link href="/dashboard/teacher/student">
                <Button variant="outline" className="w-full justify-start">
                  <GraduationCap className="h-4 w-4 mr-2" />
                  View Students
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              Recent Activities
            </CardTitle>
            <CardDescription>Your latest activities and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {safeActivities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="p-2 rounded-full bg-gray-100">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{activity.title}</p>
                    <p className="text-xs text-gray-500 truncate">{activity.description}</p>
                  </div>
                  <Badge variant="secondary" className={getStatusColor(activity.status)}>
                    {activity.status}
                  </Badge>
                </div>
              ))}
              {safeActivities.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No recent activities</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-red-600" />
            Pending Tasks
          </CardTitle>
          <CardDescription>Tasks that require your attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {safeStats.pendingAssignments > 0 && (
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="font-medium text-yellow-800">{safeStats.pendingAssignments} assignments to grade</p>
                    <p className="text-sm text-yellow-600">Students have submitted assignments awaiting your review</p>
                  </div>
                </div>
                <Link href="/dashboard/teacher/assignment">
                  <Button variant="outline" size="sm">Review</Button>
                </Link>
              </div>
            )}

            {safeStats.upcomingExams > 0 && (
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <ClipboardList className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-blue-800">{safeStats.upcomingExams} upcoming exams</p>
                    <p className="text-sm text-blue-600">Prepare and schedule your upcoming examinations</p>
                  </div>
                </div>
                <Link href="/dashboard/teacher/exam">
                  <Button variant="outline" size="sm">View</Button>
                </Link>
              </div>
            )}

            {(!safeStats.pendingAssignments && !safeStats.upcomingExams) && (
              <div className="text-center py-8">
                <div className="text-green-600 mb-2">
                  <svg className="h-12 w-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-600">All caught up! No pending tasks at the moment.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeacherDashboard; 