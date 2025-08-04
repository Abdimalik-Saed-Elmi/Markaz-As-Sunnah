"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2, Save, CheckCircle, BookOpen, School, User, PenTool, Award, FileText, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

interface Exam {
    id: string;
    name: string;
    examType: {
        name: string;
    };
    AcademicPeriod: {
        academicYear: string;
        term: string;
    };
}

interface Classroom {
    id: string;
    className: string;
    grade: {
        gradeName: string;
    };
}

interface Student {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    profilePictureId?: string;
}

interface ExamSubject {
    id: string; // This is the ExamSubject ID
    subjectId: string; // This is the actual Subject ID
    subjectName: string;
    subjectCode: string;
    maxScore: number;
    passingScore: number;
}

interface StudentGrade {
    studentId: string;
    studentName: string;
    studentIdNumber: string;
    studentImage?: string;
    subjects: {
        examSubjectId: string; // ExamSubject ID
        subjectId: string; // Actual Subject ID
        subjectName: string;
        subjectCode: string;
        score: string;
        saved: boolean;
        isExisting?: boolean;
    }[];
}

export default function TeacherExamGrading() {
    const queryClient = useQueryClient();
    const [selectedExam, setSelectedExam] = useState<string>("");
    const [selectedClassroom, setSelectedClassroom] = useState<string>("");
    const [studentGrades, setStudentGrades] = useState<StudentGrade[]>([]);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [classroomOpen, setClassroomOpen] = useState(false);
    const [examOpen, setExamOpen] = useState(false);
    const [savingGrades, setSavingGrades] = useState(false);

    // React Query hooks for teacher's exams
    const { data: exams = [], isLoading: examsLoading } = useQuery({
        queryKey: ['teacher-exams'],
        queryFn: async () => {
            const response = await fetch("/api/teacher/exam");
            if (!response.ok) throw new Error("Failed to fetch exams");
            return response.json();
        },
    });

    const { data: classrooms = [], isLoading: classroomsLoading } = useQuery({
        queryKey: ['teacher-exam-classrooms', selectedExam],
        queryFn: async () => {
            if (!selectedExam) return [];
            const response = await fetch(`/api/teacher/exam/${selectedExam}/classrooms`);
            if (!response.ok) throw new Error("Failed to fetch classrooms");
            return response.json();
        },
        enabled: !!selectedExam,
    });

    const { data: classroomData, isLoading: classroomDataLoading } = useQuery({
        queryKey: ['teacher-classroom-data', selectedExam, selectedClassroom],
        queryFn: async () => {
            if (!selectedExam || !selectedClassroom) return null;
            
            const [studentsResponse, examSubjectsResponse] = await Promise.all([
                fetch(`/api/teacher/classrooms/${selectedClassroom}/students`),
                fetch(`/api/teacher/exam/${selectedExam}/classrooms/${selectedClassroom}/subjects`),
            ]);

            if (!studentsResponse.ok || !examSubjectsResponse.ok) {
                throw new Error("Failed to fetch classroom data");
            }

            const [studentsData, examSubjectsData] = await Promise.all([
                studentsResponse.json(),
                examSubjectsResponse.json(),
            ]);

            return { students: studentsData, subjects: examSubjectsData };
        },
        enabled: !!selectedExam && !!selectedClassroom,
    });

    // Debug useEffect to monitor state changes
    useEffect(() => {
        console.log("studentGrades state changed:", studentGrades);
        console.log("studentGrades length:", studentGrades.length);
    }, [studentGrades]);

    const handleExamChange = (examId: string) => {
        setSelectedExam(examId);
        setSelectedClassroom("");
        setStudentGrades([]);
        setHasUnsavedChanges(false);
    };

    const handleClassroomChange = async (classroomId: string) => {
        setSelectedClassroom(classroomId);
        setStudentGrades([]);
        setHasUnsavedChanges(false);
        
        // Fetch existing results when classroom changes
        if (classroomData) {
            await fetchExistingResults(classroomId, classroomData.subjects, classroomData.students);
        }
    };

    // Effect to fetch existing results when classroom data changes
    useEffect(() => {
        if (classroomData && selectedClassroom) {
            fetchExistingResults(selectedClassroom, classroomData.subjects, classroomData.students);
        }
    }, [classroomData, selectedClassroom]);

   
    const fetchExistingResults = async (classroomId: string, examSubjects: ExamSubject[], studentsData: Student[]) => {
        try {
            const existingResultsPromises = studentsData.map(student =>
                fetch(`/api/teacher/exam/${selectedExam}/classrooms/${classroomId}/students/${student.id}/results`)
                    .then(response => response.ok ? response.json() : [])
                    .catch(() => [])
            );

            const allExistingResults = await Promise.all(existingResultsPromises);

            console.log("Exam Subjects:", examSubjects);
            console.log("All Existing Results:", allExistingResults);
            console.log("Students Data:", studentsData);

            // Create student grades with existing results or default scores
            const studentGradesData = studentsData.map((student: Student, studentIndex) => {
                console.log(`Processing student ${studentIndex}:`, student);
                console.log(`Student ${studentIndex} results:`, allExistingResults[studentIndex]);
                
                return {
                    studentId: student.id,
                    studentName: `${student.firstName} ${student.lastName}`,
                    studentIdNumber: student.studentId || '',
                    studentImage: student.profilePictureId,
                    subjects: examSubjects.map((examSubject: ExamSubject) => {
                        const existingResult = allExistingResults[studentIndex]?.find((result: any) => 
                            result.examSubjectId === examSubject.id
                        );
                        
                        console.log(`Student ${studentIndex}, Subject ${examSubject.subjectName}:`, {
                            examSubjectId: examSubject.id,
                            existingResult: existingResult,
                            score: existingResult ? existingResult.score : "50"
                        });
                        
                                                 if (existingResult && existingResult.score !== null) {
                             // Student has existing result for this exam subject - show it
                             return {
                                 examSubjectId: examSubject.id,
                                 subjectId: examSubject.subjectId,
                                 subjectName: examSubject.subjectName,
                                 subjectCode: examSubject.subjectCode,
                                 score: existingResult.score.toString(),
                                 saved: true,
                                 isExisting: true
                             };
                         } else {
                             // No existing result for this exam subject - show empty field
                             return {
                                 examSubjectId: examSubject.id,
                                 subjectId: examSubject.subjectId,
                                 subjectName: examSubject.subjectName,
                                 subjectCode: examSubject.subjectCode,
                                 score: "",
                                 saved: false,
                                 isExisting: false
                             };
                         }
                    })
                };
            });

            console.log("Final studentGradesData:", studentGradesData);
            setStudentGrades(studentGradesData);
            console.log("State should be updated now");
        } catch (error) {
            console.error("Failed to fetch existing results:", error);
        }
    };

    const handleScoreChange = (studentId: string, examSubjectId: string, value: string) => {
        setStudentGrades(prev => 
            prev.map(student => 
                student.studentId === studentId 
                    ? {
                        ...student,
                        subjects: student.subjects.map(subject =>
                            subject.examSubjectId === examSubjectId 
                                ? { ...subject, score: value, saved: false }
                                : subject
                        )
                    }
                    : student
            )
        );
        setHasUnsavedChanges(true);
    };

    // Save grade mutation for teachers
    const saveGradeMutation = useMutation({
        mutationFn: async (grade: { studentId: string; subjectId: string; score: string; remarks: string }) => {
            const response = await fetch("/api/teacher/exam/results", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    examId: selectedExam,
                    classroomId: selectedClassroom,
                    studentId: grade.studentId,
                    subjectId: grade.subjectId,
                    score: parseFloat(grade.score),
                    remarks: grade.remarks,
                }),
            });

            if (!response.ok) throw new Error("Failed to save grade");
            return response.json();
        },
        onSuccess: (data, grade) => {
            // Update the grade status
            setStudentGrades(prev => 
                prev.map(student => 
                    student.studentId === grade.studentId 
                        ? {
                            ...student,
                            subjects: student.subjects.map(subject =>
                                subject.subjectId === grade.subjectId 
                                    ? { ...subject, saved: true, isExisting: true }
                                    : subject
                            )
                        }
                        : student
                )
            );
        },
        onError: (error) => {
            console.error(error);
            toast.error("Failed to save grade");
        },
    });

    const saveAllGrades = async () => {
        const unsavedGrades = studentGrades.flatMap(student =>
            student.subjects
                .filter(subject => subject.score && !subject.saved)
                .map(subject => ({
                    studentId: student.studentId,
                    subjectId: subject.subjectId, // This is the actual Subject ID
                    score: subject.score,
                    remarks: "", // Empty remarks since we removed the field
                }))
        );

        if (unsavedGrades.length === 0) {
            toast.info("No new grades to save");
            return;
        }

        setSavingGrades(true);
        try {
            // Save all grades in parallel
            await Promise.all(unsavedGrades.map(grade => saveGradeMutation.mutateAsync(grade)));
            toast.success("All grades saved successfully!");
            setHasUnsavedChanges(false);
            
            // Invalidate and refetch classroom data to get updated results
            queryClient.invalidateQueries({ queryKey: ['teacher-classroom-data', selectedExam, selectedClassroom] });
        } catch (error) {
            toast.error("Failed to save some grades");
        } finally {
            setSavingGrades(false);
        }
    };

    const getGradeColor = (score: string) => {
        const numScore = parseFloat(score);
        if (!score || isNaN(numScore)) return "text-gray-500";
        if (numScore >= 90) return "text-green-600 font-bold";
        if (numScore >= 80) return "text-green-500";
        if (numScore >= 70) return "text-blue-500";
        if (numScore >= 60) return "text-yellow-600";
        if (numScore >= 50) return "text-orange-500";
        return "text-red-500";
    };

    const getSelectedExamName = () => {
        const exam = exams.find((e: Exam) => e.id === selectedExam);
        if (!exam) return "Select an exam";
        
        const examTypeName = exam.examType?.name || 'Unknown';
        const academicYear = exam.AcademicPeriod?.academicYear || '';
        const term = exam.AcademicPeriod?.term || '';
        
        return `${exam.name} (${examTypeName})${academicYear ? ` - ${academicYear} ${term}` : ''}`;
    };

    const getSelectedClassroomName = () => {
        const classroom = classrooms.find((c: Classroom) => c.id === selectedClassroom);
        return classroom ? `${classroom.grade.gradeName} - ${classroom.className}` : "Select a classroom";
    };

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
                                <Popover open={examOpen} onOpenChange={setExamOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={examOpen}
                                            className="w-full justify-between h-11 bg-white transition-all hover:border-green-400 focus:ring-green-500"
                                        >
                                            {getSelectedExamName()}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-full p-0">
                                        <Command>
                                            <CommandInput placeholder="Search exams..." />
                                            <CommandList>
                                                <CommandEmpty>No exam found.</CommandEmpty>
                                                                                                 <CommandGroup>
                                                     {exams.map((exam: Exam) => (
                                                         <CommandItem
                                                             key={exam.id}
                                                             value={`${exam.name} ${exam.examType.name}`}
                                                             onSelect={() => {
                                                                 handleExamChange(exam.id);
                                                                 setExamOpen(false);
                                                             }}
                                                         >
                                                             <Check
                                                                 className={cn(
                                                                     "mr-2 h-4 w-4",
                                                                     selectedExam === exam.id ? "opacity-100" : "opacity-0"
                                                                 )}
                                                             />
                                                             {exam.name} ({exam.examType?.name || 'Unknown'}){exam.AcademicPeriod ? ` - ${exam.AcademicPeriod.academicYear} ${exam.AcademicPeriod.term}` : ''}
                                                         </CommandItem>
                                                     ))}
                                                 </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="space-y-3">
                                <Label className="flex items-center gap-2 text-green-700">
                                    <School className="h-4 w-4" />
                                    Classroom
                                </Label>
                                <Popover open={classroomOpen} onOpenChange={setClassroomOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={classroomOpen}
                                            className="w-full justify-between h-11 bg-white transition-all hover:border-green-400 focus:ring-green-500"
                                                                                         disabled={!selectedExam || classroomsLoading}
                                        >
                                            {getSelectedClassroomName()}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-full p-0">
                                        <Command>
                                            <CommandInput placeholder="Search classrooms..." />
                                            <CommandList>
                                                <CommandEmpty>No classroom found.</CommandEmpty>
                                                                                                 <CommandGroup>
                                                     {classrooms.map((classroom: Classroom) => (
                                                         <CommandItem
                                                             key={classroom.id}
                                                             value={`${classroom.grade.gradeName} ${classroom.className}`}
                                                             onSelect={() => {
                                                                 handleClassroomChange(classroom.id);
                                                                 setClassroomOpen(false);
                                                             }}
                                                         >
                                                             <Check
                                                                 className={cn(
                                                                     "mr-2 h-4 w-4",
                                                                     selectedClassroom === classroom.id ? "opacity-100" : "opacity-0"
                                                                 )}
                                                             />
                                                             {classroom.grade.gradeName} - {classroom.className}
                                                         </CommandItem>
                                                     ))}
                                                 </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </motion.div>

                        {/* Summary */}
                        <AnimatePresence>
                            {selectedClassroom && studentGrades.length > 0 && (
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
                                                <p className="text-sm font-semibold text-slate-700">{getSelectedExamName()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2.5 rounded-full bg-emerald-100 text-emerald-700">
                                                <School className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-emerald-600 font-medium uppercase tracking-wider">Class</p>
                                                <p className="text-sm font-semibold text-slate-700">{getSelectedClassroomName()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2.5 rounded-full bg-teal-100 text-teal-700">
                                                <User className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-teal-600 font-medium uppercase tracking-wider">Students</p>
                                                <p className="text-sm font-semibold text-slate-700">{studentGrades.length}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2.5 rounded-full bg-cyan-100 text-cyan-700">
                                                <BookOpen className="h-5 w-5" />
                                            </div>
                                                                                         <div>
                                                 <p className="text-xs text-cyan-600 font-medium uppercase tracking-wider">Subjects</p>
                                                 <p className="text-sm font-semibold text-slate-700">{classroomData?.subjects?.length || 0}</p>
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
                                     onClick={saveAllGrades} 
                                     disabled={savingGrades}
                                     className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all px-6"
                                 >
                                     {savingGrades ? (
                                         <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving All Grades...</>
                                     ) : (
                                         <><Save className="mr-2 h-4 w-4" /> Save All Grades</>
                                     )}
                                 </Button>
                            </motion.div>
                        )}

                                                 {/* Students Table */}
                         <AnimatePresence>
                             {selectedClassroom && (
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
                                     
                                                                           {classroomDataLoading ? (
                                          <div className="p-8 text-center">
                                              <div className="flex items-center justify-center space-x-2">
                                                  <Loader2 className="h-6 w-6 animate-spin text-green-600" />
                                                  <span className="text-slate-600">Loading students and grades...</span>
                                              </div>
                                          </div>
                                      ) : (classroomData?.students?.length || 0) > 0 ? (
                                         <div className="overflow-x-auto max-w-full" style={{ maxWidth: 'calc(100vw - 2rem)' }}>
                                             <div className="min-w-max">
                                                 <Table>
                                                     <TableHeader className="bg-slate-50">
                                                         <TableRow>
                                                             <TableHead className="w-[200px] min-w-[200px] sticky left-0 bg-slate-50 z-20 shadow-sm">
                                                                 Student
                                                             </TableHead>
                                                                                                                       {classroomData?.subjects?.map((subject: ExamSubject) => (
                                                                  <TableHead key={subject.id} className="w-[120px] min-w-[120px] text-center">
                                                                      <div className="text-xs font-medium">
                                                                          <div>{subject.subjectName}</div>
                                                                          <div className="text-gray-500">({subject.subjectCode})</div>
                                                                      </div>
                                                                  </TableHead>
                                                              ))}
                                                         </TableRow>
                                                     </TableHeader>
                                                                                                       <TableBody>
                                                          {classroomData?.students?.map((student: Student, studentIndex: number) => (
                                                              <TableRow key={student.id} className="hover:bg-slate-50">
                                                                  <TableCell className="sticky left-0 bg-white z-20 shadow-sm">
                                                                      <div className="flex items-center space-x-3">
                                                                          <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                                                                              <User className="h-4 w-4 text-green-600" />
                                                                          </div>
                                                                          <div>
                                                                              <div className="font-medium text-sm">{`${student.firstName} ${student.lastName}`}</div>
                                                                              <div className="text-xs text-gray-500">ID: {student.studentId || ''}</div>
                                                                          </div>
                                                                      </div>
                                                                  </TableCell>
                                                                                                                             {classroomData?.subjects?.map((subject: ExamSubject) => {
                                                                   // Find the corresponding grade data
                                                                   const studentGrade = studentGrades.find(sg => sg.studentId === student.id);
                                                                   const subjectGrade = studentGrade?.subjects.find(s => s.examSubjectId === subject.id);
                                                                   
                                                                   return (
                                                                       <TableCell key={subject.id} className="text-center">
                                                                           <div className="space-y-1">
                                                                               <div className="flex items-center justify-center space-x-1">
                                                                                   {studentGrades.length === 0 ? (
                                                                                       // Skeleton loading for input
                                                                                       <div className="w-16 h-8 bg-gray-200 animate-pulse rounded-md flex items-center justify-center">
                                                                                           <div className="w-8 h-4 bg-gray-300 rounded"></div>
                                                                                       </div>
                                                                                   ) : (
                                                                                       <Input
                                                                                           type="number"
                                                                                           min={0}
                                                                                           max={100}
                                                                                           value={subjectGrade?.score || ""}
                                                                                           onChange={(e) => handleScoreChange(student.id, subject.id, e.target.value)}
                                                                                           className={`w-16 h-8 text-sm text-center ${getGradeColor(subjectGrade?.score || "")} placeholder-red-900`}
                                                                                           placeholder="0"
                                                                                       />
                                                                                   )}
                                                                                   <span className="text-xs text-gray-500">/100</span>
                                                                               </div>
                                                                               {studentGrades.length > 0 && subjectGrade?.saved && (
                                                                                   <div className="flex items-center justify-center gap-1 text-xs">
                                                                                       <CheckCircle className="h-3 w-3 text-green-600" />
                                                                                       <span className="text-green-600">{subjectGrade?.isExisting ? 'Existing' : 'Saved'}</span>
                                                                                   </div>
                                                                               )}
                                                                           </div>
                                                                       </TableCell>
                                                                   );
                                                               })}
                                                         </TableRow>
                                                     ))}
                                                 </TableBody>
                                             </Table>
                                             </div>
                                         </div>
                                                                           ) : (
                                          <div className="p-8 text-center">
                                              <div className="flex items-center justify-center space-x-2">
                                                  <AlertCircle className="h-6 w-6 text-orange-500" />
                                                  <span className="text-slate-600">
                                                      {classroomData ? "No students found in this classroom" : "Select a classroom to view students"}
                                                  </span>
                                              </div>
                                          </div>
                                      )}
                                 </motion.div>
                             )}
                         </AnimatePresence>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
} 