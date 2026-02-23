"use client";

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
  AlertCircle,
  Award,
  FileText,
  School,
  User,
  PenTool,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';
import { toast } from 'sonner';
import { motion, AnimatePresence } from "framer-motion";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";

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
  examType: string | { id: string; name: string; description?: string; weight?: number; createdAt?: string; updatedAt?: string };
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
  const queryClient = useQueryClient();
  const [selectedExam, setSelectedExam] = useState<string>('');
  const [selectedExamSubject, setSelectedExamSubject] = useState<string>('');
  const [selectedClassroom, setSelectedClassroom] = useState<string>('');
  const [studentGrades, setStudentGrades] = useState<any[]>([]);
  const [gradingData, setGradingData] = useState<GradingData | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [classroomOpen, setClassroomOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [savingGrades, setSavingGrades] = useState(false);

  // Fetch teacher's exams
  const { data: teacherExams = [], isLoading: examsLoading } = useQuery({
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
      const selectedExamData = teacherExams.find((e: TeacherExam) => e.id === selectedExam);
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

    setGradingData((prev: GradingData | null) => {
      if (!prev) return prev;
      
      const updatedStudents = prev.students.map((student: ExamResult) => 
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

    setGradingData((prev: GradingData | null) => {
      if (!prev) return prev;
      
      const updatedStudents = prev.students.map((student: ExamResult) => 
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
      .filter((student: ExamResult) => student.score > 0)
      .map((student: ExamResult) => ({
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

  const selectedExamData = teacherExams?.find((e: TeacherExam) => e.id === selectedExam);
  const selectedExamSubjectData = selectedExamData?.subjects.find((s: ExamSubject) => s.id === selectedExamSubject);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto py-6"
    >
      <Card className="shadow-lg border-t-4 border-t-green-500 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-slate-50 to-green-50 border-b">
          <div className="flex items-center gap-2">
            <Award className="h-6 w-6 text-green-500" />
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
              Teacher Exam Grading
            </CardTitle>
        </div>
          <CardDescription className="text-slate-600">Grade your students for assigned exams</CardDescription>
        </CardHeader>
        
        <CardContent className="pt-8 pb-6 px-6">
          <div className="space-y-8">
            {/* Selections Section */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="grid md:grid-cols-2 gap-6"
            >
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-green-700">
                  <FileText className="h-4 w-4" />
                  Exam
                </Label>
              <Select value={selectedExam} onValueChange={setSelectedExam}>
                  <SelectTrigger className="w-full h-11 bg-white transition-all hover:border-green-400 focus:ring-green-500">
                  <SelectValue placeholder="Select an exam" />
                </SelectTrigger>
                <SelectContent>
                  {teacherExams?.map((exam: TeacherExam) => {
                    const examTypeLabel = typeof exam.examType === "string"
                      ? exam.examType
                      : (exam.examType as { name?: string })?.name ?? "Unknown";
                    return (
                      <SelectItem key={exam.id} value={exam.id}>
                        {exam.name} - {examTypeLabel} ({exam.academicPeriod} {exam.term})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-green-700">
                  <BookOpen className="h-4 w-4" />
                  Subject
                </Label>
              <Select 
                value={selectedExamSubject} 
                onValueChange={setSelectedExamSubject}
                disabled={!selectedExam || (selectedExamData?.subjects.length || 0) === 0}
              >
                  <SelectTrigger className="w-full h-11 bg-white transition-all hover:border-green-400 focus:ring-green-500">
                  <SelectValue placeholder={
                    !selectedExam 
                      ? "Select an exam first" 
                      : selectedExamData?.subjects.length === 0 
                        ? "No subjects assigned" 
                        : "Select a subject"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {selectedExamData?.subjects.map((subject: ExamSubject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.subjectName} ({subject.subjectCode}) - {subject.className} {subject.gradeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              </div>
            </motion.div>

            {/* Summary */}
            <AnimatePresence>
              {selectedExam && selectedExamSubject && gradingData && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="bg-gradient-to-r from-green-50 to-emerald-50 p-5 rounded-xl border border-green-100 shadow-sm"
                >
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 rounded-full bg-green-100 text-green-700">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-green-600 font-medium uppercase tracking-wider">Exam</p>
                        <p className="text-sm font-semibold text-slate-700">{gradingData.examName}</p>
            </div>
          </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 rounded-full bg-emerald-100 text-emerald-700">
              <BookOpen className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-emerald-600 font-medium uppercase tracking-wider">Subject</p>
                        <p className="text-sm font-semibold text-slate-700">{gradingData.subjectName}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 rounded-full bg-teal-100 text-teal-700">
                        <School className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-teal-600 font-medium uppercase tracking-wider">Class</p>
                        <p className="text-sm font-semibold text-slate-700">{gradingData.className} {gradingData.gradeName}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 rounded-full bg-cyan-100 text-cyan-700">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-cyan-600 font-medium uppercase tracking-wider">Students</p>
                        <p className="text-sm font-semibold text-slate-700">{gradingData.students?.length || 0}</p>
                      </div>
                    </div>
                </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Save Button */}
            {hasUnsavedChanges && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-end"
              >
                <Button 
                  onClick={handleSaveGrades}
                  disabled={saveGradesMutation.isPending}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all px-6"
                >
                  {saveGradesMutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving Grades...</>
                  ) : (
                    <><Save className="mr-2 h-4 w-4" /> Save All Grades</>
                  )}
                </Button>
              </motion.div>
            )}

            {/* Grading Table */}
            <AnimatePresence>
              {selectedExam && selectedExamSubject && (
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 30 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="rounded-xl border shadow-sm overflow-hidden"
                >
                  <div className="bg-gradient-to-r from-slate-100 to-slate-50 py-3 px-4 border-b">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-green-600" />
                      <h3 className="font-medium text-slate-800">Student Grades</h3>
                    </div>
                  </div>
                  
            {examLoading ? (
                    <div className="p-8 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <Loader2 className="h-6 w-6 animate-spin text-green-600" />
                        <span className="text-slate-600">Loading students and grades...</span>
                      </div>
                    </div>
            ) : gradingData && gradingData.students.length > 0 ? (
                     <div className="overflow-x-auto" style={{ maxWidth: 'calc(100vw - 300px)' }}>
                       <div className="min-w-max">
              <DataTable 
                columns={columns(gradingData.maxScore, handleScoreChange, handleCommentsChange)} 
                data={gradingData.students} 
                search="studentName"
              />
                       </div>
                     </div>
                  ) : (
                    <div className="p-8 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <AlertCircle className="h-6 w-6 text-orange-500" />
                        <span className="text-slate-600">
                          {gradingData ? "No students found in this class for this subject" : "Select an exam and subject to view students"}
                        </span>
                      </div>
              </div>
            )}
                </motion.div>
      )}
            </AnimatePresence>

      {/* Instructions */}
      {!selectedExam && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100"
              >
                <div className="flex items-center gap-3 mb-4">
                  <AlertCircle className="h-6 w-6 text-blue-600" />
                  <h3 className="text-lg font-semibold text-blue-900">Getting Started</h3>
                </div>
                <div className="space-y-3 text-sm text-blue-800">
              <p>1. Select an exam from the dropdown above</p>
                  <p>2. Choose the subject you want to grade</p>
              <p>3. Enter scores and comments for each student</p>
              <p>4. Click "Save Grades" when finished</p>
                </div>
              </motion.div>
            )}
            </div>
          </CardContent>
        </Card>
    </motion.div>
  );
};

export default ExamGrading; 