"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  TrendingUp,
  CalendarDays,
  Download,
  Filter
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';

interface AttendanceRecord {
  id: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  classroom: {
    name: string;
    grade: {
      name: string;
    };
  };
  remarks?: string;
}

interface AttendanceStats {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  excusedDays: number;
  attendanceRate: number;
  currentStreak: number;
  longestStreak: number;
}

const ALL_TIME_VALUE = "__all__";

const StudentAttendance = () => {
  const [selectedMonth, setSelectedMonth] = useState<string>(ALL_TIME_VALUE);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const monthParam = selectedMonth && selectedMonth !== ALL_TIME_VALUE ? selectedMonth : "";
  const { data: attendance, isLoading } = useQuery({
    queryKey: ['student-attendance', monthParam],
    queryFn: async (): Promise<AttendanceRecord[]> => {
      const response = await axios.get(`${API}/student/attendance${monthParam ? `?month=${monthParam}` : ''}`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['student-attendance-stats', monthParam],
    queryFn: async (): Promise<AttendanceStats> => {
      const response = await axios.get(`${API}/student/attendance/stats${monthParam ? `?month=${monthParam}` : ''}`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading || statsLoading) {
    return <Loading />;
  }

  const filteredAttendance = attendance?.filter(record => 
    statusFilter === 'all' || record.status === statusFilter
  ) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT': return 'text-green-600 bg-green-50 border-green-200';
      case 'ABSENT': return 'text-red-600 bg-red-50 border-red-200';
      case 'LATE': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'EXCUSED': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PRESENT': return <CheckCircle className="h-4 w-4" />;
      case 'ABSENT': return <XCircle className="h-4 w-4" />;
      case 'LATE': return <AlertCircle className="h-4 w-4" />;
      case 'EXCUSED': return <Clock className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getMonthOptions = (): { value: string; label: string }[] => {
    const months: { value: string; label: string }[] = [];
    const currentDate = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      months.push({ value, label });
    }
    return months;
  };

  const monthOptions = getMonthOptions();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Record</h1>
          <p className="text-gray-600 mt-1">Track your daily attendance and view statistics</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Record
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger>
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_TIME_VALUE}>All Time</SelectItem>
                {monthOptions.map((month) => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PRESENT">Present</SelectItem>
                <SelectItem value="ABSENT">Absent</SelectItem>
                <SelectItem value="LATE">Late</SelectItem>
                <SelectItem value="EXCUSED">Excused</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              onClick={() => {
                setSelectedMonth('');
                setStatusFilter('all');
              }}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">Attendance Rate</p>
                  <p className="text-3xl font-bold text-green-900">{stats.attendanceRate.toFixed(1)}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">Present Days</p>
                  <p className="text-3xl font-bold text-blue-900">{stats.presentDays}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 text-sm font-medium">Current Streak</p>
                  <p className="text-3xl font-bold text-orange-900">{stats.currentStreak}</p>
                </div>
                <CalendarDays className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 text-sm font-medium">Total Days</p>
                  <p className="text-3xl font-bold text-purple-900">{stats.totalDays}</p>
                </div>
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Statistics */}
      {stats && (
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Detailed Statistics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{stats.absentDays}</div>
                <div className="text-sm text-gray-600">Absent Days</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{stats.lateDays}</div>
                <div className="text-sm text-gray-600">Late Days</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.excusedDays}</div>
                <div className="text-sm text-gray-600">Excused Days</div>
              </div>
            </div>
            {stats.longestStreak > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                <div className="text-lg font-semibold text-gray-900">
                  Longest Attendance Streak: {stats.longestStreak} days
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Attendance Records */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Attendance Records</span>
          </CardTitle>
          <CardDescription>
            {filteredAttendance.length} record{filteredAttendance.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAttendance.length > 0 ? (
            <div className="space-y-4">
              {filteredAttendance.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-full ${getStatusColor(record.status).split(' ')[1]}`}>
                      {getStatusIcon(record.status)}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {formatDate(record.date)}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {record.classroom.name} • {record.classroom.grade.name}
                      </p>
                      {record.remarks && (
                        <p className="text-xs text-gray-500 mt-1">
                          {record.remarks}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={getStatusColor(record.status)}
                  >
                    {record.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
              <p className="text-gray-500">
                {statusFilter !== 'all' 
                  ? 'No records match the selected status filter.'
                  : 'No attendance records available for the selected period.'
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Calendar View Placeholder */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CalendarDays className="h-5 w-5" />
            <span>Monthly Calendar View</span>
          </CardTitle>
          <CardDescription>Visual representation of your attendance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center text-gray-500">
              <CalendarDays className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Calendar view will be displayed here</p>
              <p className="text-sm">(Calendar component to be implemented)</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentAttendance; 