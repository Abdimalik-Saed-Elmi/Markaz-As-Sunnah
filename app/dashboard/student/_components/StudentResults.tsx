"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart3, 
  Calendar, 
  BookOpen, 
  Download,
  Eye,
  Star,
  Trophy,
  ArrowLeft,
  Table,
  CheckSquare,
  XSquare,
  Minus,
  Zap,
  Sparkles
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';

interface AcademicPeriod {
  id: string;
  academicYear: string;
  term: string;
}

interface ExamResult {
  id: string;
  score: number;
  submittedAt: string;
  grade?: string;
  examSubject: {
    passingScore: number;
    classroomSubject: {
      subject: {
        subjectName: string;
        subjectCode: string;
      };
    };
    examClassroom: {
      exam: {
        id: string;
        name: string;
        startDate: string;
        examType: {
          name: string;
        };
      };
    };
  };
}

const StudentResults = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');

  const { data: academicPeriods, isLoading: periodsLoading } = useQuery<AcademicPeriod[]>({
    queryKey: ['academic-periods'],
    queryFn: async () => {
      const response = await axios.get(`${API}/academic-periods`);
      return response.data;
    },
  });

  const { data: results, isLoading: resultsLoading } = useQuery<ExamResult[]>({
    queryKey: ['student-results', selectedPeriod],
    queryFn: async () => {
      const response = await axios.get(`${API}/student/results${selectedPeriod ? `?academicPeriodId=${selectedPeriod}` : ''}`);
      return response.data;
    },
    enabled: !!selectedPeriod,
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getGradeColor = (grade: string) => {
    const gradeColors: { [key: string]: string } = {
      'A': 'bg-green-100 text-green-800 border-green-200',
      'B': 'bg-blue-100 text-blue-800 border-blue-200',
      'C': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'D': 'bg-orange-100 text-orange-800 border-orange-200',
      'F': 'bg-red-100 text-red-800 border-red-200',
    };
    return gradeColors[grade] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getScoreColor = (score: number, passingScore: number) => {
    if (score >= passingScore) return 'text-green-600';
    return 'text-red-600';
  };

  const getPassStatus = (score: number, passingScore: number) => {
    return score >= passingScore ? 'PASS' : 'FAIL';
  };

  const getPassIcon = (score: number, passingScore: number) => {
    return score >= passingScore ? 
      <CheckSquare className="h-5 w-5 text-green-600" /> : 
      <XSquare className="h-5 w-5 text-red-600" />;
  };

  if (periodsLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#333333]">
            Provisional Results
          </h1>
          <p className="text-gray-600 mt-1">View your examination results and performance analytics</p>
        </div>
        <Button variant="outline" className="border-[#28a745] text-[#28a745] hover:bg-[#28a745]/10">
          <Download className="h-4 w-4 mr-2" />
          Export Results
        </Button>
      </div>

      {/* Period Selection */}
      <Card className="border-0 shadow-lg bg-white">
        <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
          <CardTitle className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <span>Select Period</span>
          </CardTitle>
          <CardDescription>Choose an academic period to view your results</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-full md:w-96">
                <SelectValue placeholder="Select academic period" />
              </SelectTrigger>
              <SelectContent>
                {academicPeriods?.map((period) => (
                  <SelectItem key={period.id} value={period.id}>
                    {period.academicYear} - {period.term}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              className="bg-[#28a745] hover:bg-[#28a745]/90 text-white"
              disabled={!selectedPeriod}
            >
              View
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      {selectedPeriod && results && (
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
            <CardTitle className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center">
                <Table className="w-4 h-4 text-white" />
              </div>
              <span>Results Table</span>
            </CardTitle>
            <CardDescription>Your examination results for the selected period</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {resultsLoading ? (
              <Loading />
            ) : results.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#dee2e6]">
                      <th className="text-left py-4 px-4 font-semibold text-[#333333]">UNIT CODE</th>
                      <th className="text-left py-4 px-4 font-semibold text-[#333333]">UNIT DESCRIPTION</th>
                      <th className="text-center py-4 px-4 font-semibold text-[#333333]">MARK</th>
                      <th className="text-center py-4 px-4 font-semibold text-[#333333]">GRADE</th>
                      <th className="text-center py-4 px-4 font-semibold text-[#333333]">CREDIT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, index) => (
                      <tr key={result.id} className={`border-b border-[#dee2e6] ${index % 2 === 0 ? 'bg-[#f8f9fa]' : 'bg-white'}`}>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                              <BookOpen className="w-4 h-4 text-[#28a745]" />
                            </div>
                            <div>
                              <p className="font-medium text-[#333333]">
                                {result.examSubject.classroomSubject.subject.subjectCode}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-[#333333]">
                            {result.examSubject.classroomSubject.subject.subjectName}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`text-2xl font-bold ${getScoreColor(result.score, result.examSubject.passingScore)}`}>
                            {result.score}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          {result.grade ? (
                            <Badge className={getGradeColor(result.grade)}>
                              {result.grade}
                            </Badge>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className="text-[#333333] font-medium">3</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {/* Average Row */}
                <div className="mt-6 pt-4 border-t border-[#dee2e6]">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-[#333333]">Average:</span>
                    <span className="font-bold text-[#28a745]">
                      {(results.reduce((sum, result) => sum + result.score, 0) / results.length).toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Table className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-[#333333] mb-2">No results found</h3>
                <p className="text-gray-500">No examination results available for the selected academic period.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {!selectedPeriod && (
        <Card className="border-0 shadow-lg bg-[#f8f9fa]">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-[#28a745] rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-[#333333] mb-2">Select an Academic Period</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Choose an academic period from the dropdown above to view your examination results and performance analytics.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StudentResults; 