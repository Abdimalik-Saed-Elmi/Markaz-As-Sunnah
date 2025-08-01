"use client";

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable } from '@/components/ui/dataTable';
import { columns } from './columns';
import { 
  BookOpen, 
  GraduationCap, 
  ClipboardList, 
  Users, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Save,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';
import { toast } from 'sonner';

interface ExamSubject {
  id: string;
  subjectName: string;
  subjectCode: string;
  className: string;
  gradeName: string;
  maxScore: number;
  passingScore: number;
  classroomId: string;
  subjectId: string;
}

interface TeacherExam {
  id: string;
  name: string;
  description: string;
  examType: string;
  academicPeriod: string;
  term: string;
  status: string;
  startDate: string;
  endDate: string;
  subjects: ExamSubject[];
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  image?: string;
}

interface ExamResult {
  id: string;
  studentId: string;
  examSubjectId: string;
  score: number;
  maxScore: number;
  comments: string | null;
  submittedAt: string | null;
  gradedAt: string | null;
  student: Student;
}

interface GradingData {
  examId: string;
  examName: string;
  examType: string;
  academicPeriod: string;
  term: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  className: string;
  gradeName: string;
  maxScore: number;
  passingScore: number;
  students: ExamResult[];
}

const ExamGrading = () => {
  const [selectedExam, setSelectedExam] = useState<string>('');
  const [selectedExamSubject, setSelectedExamSubject] = useState<string>('');
  const [gradingData, setGradingData] = useState<GradingData | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Fetch teacher's exams
  const { data: teacherExams, isLoading: examsLoading } = useQuery({
    queryKey: ['teacher-exams'],
    queryFn: async (): Promise<TeacherExam[]> => {
      const response = await axios.get(`${API}/teacher/exam/grading/exams`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch grading data when exam subject is selected
  const { data: examData, isLoading: examLoading, refetch: refetchExamData } = useQuery({
    queryKey: ['exam-grading-data', selectedExamSubject],
    queryFn: async (): Promise<GradingData> => {
      if (!selectedExamSubject) {
        throw new Error('Exam subject must be selected');
      }
      const response = await axios.get(`${API}/teacher/exam/grading`, {
        params: { examSubjectId: selectedExamSubject }
      });
      return response.data;
    },
    enabled: !!selectedExamSubject,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Save grades mutation
  const saveGradesMutation = useMutation({
    mutationFn: async (grades: { examResultId: string; score: number; comments?: string }[]) => {
      const response = await axios.post(`${API}/teacher/exam/grading/save`, {
        grades
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Grades saved successfully!');
      setHasUnsavedChanges(false);
      refetchExamData();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to save grades');
    },
  });

  // Update local grading data when exam data changes
  useEffect(() => {
    if (examData) {
      setGradingData(examData);
      setHasUnsavedChanges(false);
    }
  }, [examData]);

  // Auto-select exam subject if only one is available
  useEffect(() => {
    if (selectedExam && teacherExams) {
      const selectedExamData = teacherExams.find(e => e.id === selectedExam);
      if (selectedExamData && selectedExamData.subjects.length === 1) {
        setSelectedExamSubject(selectedExamData.subjects[0].id);
      } else {
        setSelectedExamSubject('');
      }
    }
  }, [selectedExam, teacherExams]);

  // Handle score change
  const handleScoreChange = (examResultId: string, score: number) => {
    if (!gradingData) return;

    setGradingData(prev => {
      if (!prev) return prev;
      
      const updatedStudents = prev.students.map(student => 
        student.id === examResultId 
          ? { ...student, score: score > prev.maxScore ? prev.maxScore : score < 0 ? 0 : score }
          : student
      );

      return {
        ...prev,
        students: updatedStudents
      };
    });
    setHasUnsavedChanges(true);
  };

  // Handle comments change
  const handleCommentsChange = (examResultId: string, comments: string) => {
    if (!gradingData) return;

    setGradingData(prev => {
      if (!prev) return prev;
      
      const updatedStudents = prev.students.map(student => 
        student.id === examResultId 
          ? { ...student, comments }
          : student
      );

      return {
        ...prev,
        students: updatedStudents
      };
    });
    setHasUnsavedChanges(true);
  };

  // Save all grades
  const handleSaveGrades = () => {
    if (!gradingData) return;

    const gradesToSave = gradingData.students
      .filter(student => student.score > 0)
      .map(student => ({
        examResultId: student.id,
        score: student.score,
        comments: student.comments || undefined
      }));

    if (gradesToSave.length === 0) {
      toast.warning('No grades to save');
      return;
    }

    saveGradesMutation.mutate(gradesToSave);
  };

  if (examsLoading) {
    return <Loading />;
  }

  const selectedExamData = teacherExams?.find(e => e.id === selectedExam);
  const selectedExamSubjectData = selectedExamData?.subjects.find(s => s.id === selectedExamSubject);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Exam Grading</h1>
          <p className="text-gray-600 mt-1">Grade student exams by selecting an exam and subject.</p>
        </div>
        <div className="flex gap-3">
          {hasUnsavedChanges && (
            <Badge variant="destructive" className="flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              Unsaved Changes
            </Badge>
          )}
          <Button 
            onClick={handleSaveGrades}
            disabled={!hasUnsavedChanges || saveGradesMutation.isPending}
          >
            <Save className="h-4 w-4 mr-2" />
            {saveGradesMutation.isPending ? 'Saving...' : 'Save Grades'}
          </Button>
        </div>
      </div>

      {/* Exam and Subject Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Exam and Subject</CardTitle>
          <CardDescription>
            Choose the exam and subject you want to grade
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Exam</label>
              <Select value={selectedExam} onValueChange={setSelectedExam}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an exam" />
                </SelectTrigger>
                <SelectContent>
                  {teacherExams?.map((exam) => (
                    <SelectItem key={exam.id} value={exam.id}>
                      {exam.name} - {exam.examType} ({exam.academicPeriod} {exam.term})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Select 
                value={selectedExamSubject} 
                onValueChange={setSelectedExamSubject}
                disabled={!selectedExam || (selectedExamData?.subjects.length || 0) === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={
                    !selectedExam 
                      ? "Select an exam first" 
                      : selectedExamData?.subjects.length === 0 
                        ? "No subjects assigned" 
                        : "Select a subject"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {selectedExamData?.subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.subjectName} ({subject.subjectCode}) - {subject.className} {subject.gradeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grading Table */}
      {selectedExam && selectedExamSubject && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              {gradingData?.examName || 'Loading...'} - {selectedExamSubjectData?.subjectName}
            </CardTitle>
            <CardDescription>
              {gradingData && (
                <div className="space-y-1">
                  <p>Grade students for {gradingData.subjectName} ({gradingData.maxScore} points max)</p>
                  <p className="text-sm text-gray-500">
                    {gradingData.className} {gradingData.gradeName} • {gradingData.examType} • {gradingData.academicPeriod} {gradingData.term}
                  </p>
                </div>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {examLoading ? (
              <Loading />
            ) : gradingData && gradingData.students.length > 0 ? (
              <DataTable 
                columns={columns(gradingData.maxScore, handleScoreChange, handleCommentsChange)} 
                data={gradingData.students} 
                search="studentName"
              />
            ) : (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
                <p className="text-gray-600">No students are enrolled in this class for this subject.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {!selectedExam && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              Getting Started
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-gray-600">
              <p>1. Select an exam from the dropdown above</p>
              <p>2. Choose the subject you want to grade (will auto-select if only one subject)</p>
              <p>3. Enter scores and comments for each student</p>
              <p>4. Click "Save Grades" when finished</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ExamGrading; 