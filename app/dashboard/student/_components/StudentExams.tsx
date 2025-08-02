"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ClipboardList, 
  Calendar, 
  Clock, 
  Search,
  Filter,
  BookOpen,
  Target,
  AlertCircle,
  CheckCircle,
  Clock as ClockIcon,
  Eye
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';

interface Exam {
  id: string;
  name: string;
  description?: string;
  examDate: string;
  duration: number; // in minutes
  status: 'upcoming' | 'ongoing' | 'completed';
  examType: {
    name: string;
  };
  AcademicPeriod: {
    academicYear: string;
    term: string;
  };
  subjects: {
    id: string;
    name: string;
    examSubject: {
      id: string;
      passingScore: number;
    };
  }[];
  totalSubjects: number;
  completedSubjects: number;
}

const StudentExams = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [periodFilter, setPeriodFilter] = useState<string>('all');

  const { data: exams, isLoading } = useQuery({
    queryKey: ['student-exams'],
    queryFn: async (): Promise<Exam[]> => {
      const response = await axios.get(`${API}/student/exams`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return <Loading />;
  }

  const filteredExams = exams?.filter(exam => {
    const matchesSearch = exam.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exam.examType.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || exam.status === statusFilter;
    const matchesPeriod = periodFilter === 'all' || 
                         `${exam.AcademicPeriod.academicYear} ${exam.AcademicPeriod.term}` === periodFilter;
    
    return matchesSearch && matchesStatus && matchesPeriod;
  }) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'ongoing': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming': return <Clock className="h-4 w-4" />;
      case 'ongoing': return <AlertCircle className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getProgressPercentage = (completed: number, total: number) => {
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const uniquePeriods = [...new Set(exams?.map(exam => 
    `${exam.AcademicPeriod.academicYear} ${exam.AcademicPeriod.term}`
  ) || [])];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Exams</h1>
          <p className="text-gray-600 mt-1">View and manage your assigned examinations</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-sm">
            {exams?.length || 0} Total Exams
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search exams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="ongoing">Ongoing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={periodFilter} onValueChange={setPeriodFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Periods</SelectItem>
                {uniquePeriods.map(period => (
                  <SelectItem key={period} value={period}>{period}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setPeriodFilter('all');
              }}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Exams Grid */}
      {filteredExams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map((exam) => (
            <Card key={exam.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {exam.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {exam.examType.name}
                    </CardDescription>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`ml-2 ${getStatusColor(exam.status)}`}
                  >
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(exam.status)}
                      <span className="capitalize">{exam.status}</span>
                    </div>
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Exam Details */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {formatDate(exam.examDate)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      Duration: {formatDuration(exam.duration)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <BookOpen className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {exam.AcademicPeriod.academicYear} {exam.AcademicPeriod.term}
                    </span>
                  </div>
                </div>

                {/* Subjects Progress */}
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Subjects</span>
                    <span className="text-sm text-gray-500">
                      {exam.completedSubjects}/{exam.totalSubjects}
                    </span>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${getProgressPercentage(exam.completedSubjects, exam.totalSubjects)}%` }}
                    ></div>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500">
                    {getProgressPercentage(exam.completedSubjects, exam.totalSubjects)}% completed
                  </div>
                </div>

                {/* Subject List */}
                {exam.subjects.length > 0 && (
                  <div className="pt-3 border-t border-gray-100">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Subjects:</h4>
                    <div className="space-y-1">
                      {exam.subjects.slice(0, 3).map((subject) => (
                        <div key={subject.id} className="flex items-center justify-between text-xs">
                          <span className="text-gray-600">{subject.name}</span>
                          <span className="text-gray-500">
                            Pass: {subject.examSubject.passingScore}%
                          </span>
                        </div>
                      ))}
                      {exam.subjects.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{exam.subjects.length - 3} more subjects
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <div className="pt-4 border-t border-gray-100">
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={exam.status === 'completed'}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    {exam.status === 'completed' ? 'View Results' : 'View Details'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-0 shadow-lg">
          <CardContent className="p-12 text-center">
            <ClipboardList className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No exams found</h3>
            <p className="text-gray-500">
              {searchTerm || statusFilter !== 'all' || periodFilter !== 'all' 
                ? 'Try adjusting your filters or search terms.'
                : 'You don\'t have any exams assigned yet.'
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      {exams && exams.length > 0 && (
        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Exam Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {exams.filter(e => e.status === 'upcoming').length}
                </div>
                <div className="text-sm text-gray-600">Upcoming</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {exams.filter(e => e.status === 'ongoing').length}
                </div>
                <div className="text-sm text-gray-600">Ongoing</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {exams.filter(e => e.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {exams.reduce((acc, exam) => acc + exam.totalSubjects, 0)}
                </div>
                <div className="text-sm text-gray-600">Total Subjects</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StudentExams; 