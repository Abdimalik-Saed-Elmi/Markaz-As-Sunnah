"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
import { Loader2, Save, CheckCircle, BookOpen, School, User, PenTool, Award, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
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
}

interface Subject {
    id: string;
    subjectName: string;
}

interface SubjectScore {
    subjectId: string;
    subjectName: string;
    score: string;
    remarks: string;
    saved: boolean;
}

export default function CreateExamResult() {
    const [exams, setExams] = useState<Exam[]>([]);
    const [classrooms, setClassrooms] = useState<Classroom[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [selectedExam, setSelectedExam] = useState<string>("");
    const [selectedClassroom, setSelectedClassroom] = useState<string>("");
    const [selectedStudent, setSelectedStudent] = useState<string>("");
    const [subjectScores, setSubjectScores] = useState<SubjectScore[]>([]);
    const [loading, setLoading] = useState(false);
    const [savingSubject, setSavingSubject] = useState<string | null>(null);
    const [selectedStudentName, setSelectedStudentName] = useState<string>("");
    const [classroomOpen, setClassroomOpen] = useState(false);
    const [studentOpen, setStudentOpen] = useState(false);
    const [examOpen, setExamOpen] = useState(false);

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            const response = await fetch("/api/admin/exams");
            if (!response.ok) throw new Error("Failed to fetch exams");
            const data = await response.json();
            setExams(data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load exams");
        }
    };

    const handleExamChange = async (examId: string) => {
        setSelectedExam(examId);
        setSelectedClassroom("");
        setSelectedStudent("");
        setSubjectScores([]);
        setSelectedStudentName("");
        try {
            const response = await fetch(`/api/admin/exams/${examId}/classrooms`);
            if (!response.ok) throw new Error("Failed to fetch classrooms");
            const data = await response.json();
            setClassrooms(data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load classrooms");
        }
    };

    const handleClassroomChange = async (classroomId: string) => {
        setSelectedClassroom(classroomId);
        setSelectedStudent("");
        setSubjectScores([]);
        setSelectedStudentName("");
        try {
            const [studentsResponse, subjectsResponse] = await Promise.all([
                fetch(`/api/admin/classrooms/${classroomId}/students`),
                fetch(`/api/admin/exams/${selectedExam}/classrooms/${classroomId}/subjects`),
            ]);

            if (!studentsResponse.ok || !subjectsResponse.ok) {
                throw new Error("Failed to fetch classroom data");
            }

            const [studentsData, subjectsData] = await Promise.all([
                studentsResponse.json(),
                subjectsResponse.json(),
            ]);

            setStudents(studentsData);
            setSubjects(subjectsData);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load students and subjects");
        }
    };

    const handleStudentChange = (studentId: string) => {
        setSelectedStudent(studentId);
        const student = students.find(s => s.id === studentId);
        if (student) {
            setSelectedStudentName(`${student.firstName} ${student.lastName}`);
            
            // Initialize subject scores for the selected student
            const initialScores = subjects.map(subject => ({
                subjectId: subject.id,
                subjectName: subject.subjectName,
                score: "",
                remarks: "",
                saved: false
            }));
            
            setSubjectScores(initialScores);
        }
    };

    const handleScoreChange = (subjectId: string, value: string) => {
        setSubjectScores(prev => 
            prev.map(item => 
                item.subjectId === subjectId ? { ...item, score: value, saved: false } : item
            )
        );
    };

    const handleRemarksChange = (subjectId: string, value: string) => {
        setSubjectScores(prev => 
            prev.map(item => 
                item.subjectId === subjectId ? { ...item, remarks: value, saved: false } : item
            )
        );
    };

    const saveSubjectScore = async (subjectId: string) => {
        const subjectScore = subjectScores.find(s => s.subjectId === subjectId);
        if (!subjectScore || !subjectScore.score) {
            toast.error("Please enter a valid score");
            return;
        }

        setSavingSubject(subjectId);
        try {
            const response = await fetch("/api/admin/exams/results", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    examId: selectedExam,
                    classroomId: selectedClassroom,
                    studentId: selectedStudent,
                    subjectId: subjectId,
                    score: parseFloat(subjectScore.score),
                    remarks: subjectScore.remarks,
                }),
            });

            if (!response.ok) throw new Error("Failed to save result");

            setSubjectScores(prev => 
                prev.map(item => 
                    item.subjectId === subjectId ? { ...item, saved: true } : item
                )
            );
            toast.success(`Saved result for ${subjectScore.subjectName}`);
            
        } catch (error) {
            console.error(error);
            toast.error(`Failed to save result for ${subjectScore.subjectName}`);
        } finally {
            setSavingSubject(null);
        }
    };

    const saveAllScores = async () => {
        const unsavedScores = subjectScores.filter(s => s.score && !s.saved);
        if (unsavedScores.length === 0) {
            toast.info("No new scores to save");
            return;
        }

        setLoading(true);
        try {
            for (const score of unsavedScores) {
                await saveSubjectScore(score.subjectId);
            }
            toast.success("All scores saved successfully!");
        } catch (error) {
            toast.error("Failed to save some scores");
        } finally {
            setLoading(false);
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

    const selectedExamName = selectedExam ? 
        exams.find(e => e.id === selectedExam)?.name : "";
    
    const selectedClassroomName = selectedClassroom ? 
        classrooms.find(c => c.id === selectedClassroom)?.className : "";

    const getSelectedExamName = () => {
        const exam = exams.find(e => e.id === selectedExam);
        return exam ? `${exam.name} (${exam.examType.name})` : "Select an exam";
    };

    const getSelectedClassroomName = () => {
        const classroom = classrooms.find(c => c.id === selectedClassroom);
        return classroom ? `${classroom.grade.gradeName} - ${classroom.className}` : "Select a classroom";
    };

    const getSelectedStudentName = () => {
        const student = students.find(s => s.id === selectedStudent);
        return student ? `${student.firstName} ${student.lastName}` : "Select a student";
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container mx-auto py-6"
        >
            <Card className="shadow-lg border-t-4 border-t-blue-500 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b">
                    <div className="flex items-center gap-2">
                        <Award className="h-6 w-6 text-blue-500" />
                        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
                            Exam Results Management
                        </CardTitle>
                    </div>
                    <CardDescription className="text-slate-600">Create and manage student exam results with ease</CardDescription>
                </CardHeader>
                
                <CardContent className="pt-8 pb-6 px-6">
                    <div className="space-y-8">
                        {/* Selections Section */}
                        <motion.div 
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.3 }}
                            className="grid md:grid-cols-3 gap-6"
                        >
                            <div className="space-y-3">
                                <Label className="flex items-center gap-2 text-blue-700">
                                    <FileText className="h-4 w-4" />
                                    Exam
                                </Label>
                                <Popover open={examOpen} onOpenChange={setExamOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={examOpen}
                                            className="w-full justify-between h-11 bg-white transition-all hover:border-blue-400 focus:ring-blue-500"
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
                                                    {exams.map((exam) => (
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
                                                            {exam.name} ({exam.examType.name})
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="space-y-3">
                                <Label className="flex items-center gap-2 text-blue-700">
                                    <School className="h-4 w-4" />
                                    Classroom
                                </Label>
                                <Popover open={classroomOpen} onOpenChange={setClassroomOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={classroomOpen}
                                            className="w-full justify-between h-11 bg-white transition-all hover:border-blue-400 focus:ring-blue-500"
                                            disabled={!selectedExam}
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
                                                    {classrooms.map((classroom) => (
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

                            <div className="space-y-3">
                                <Label className="flex items-center gap-2 text-blue-700">
                                    <User className="h-4 w-4" />
                                    Student
                                </Label>
                                <Popover open={studentOpen} onOpenChange={setStudentOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={studentOpen}
                                            className="w-full justify-between h-11 bg-white transition-all hover:border-blue-400 focus:ring-blue-500"
                                            disabled={!selectedClassroom}
                                        >
                                            {getSelectedStudentName()}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-full p-0">
                                        <Command>
                                            <CommandInput placeholder="Search students by name..." />
                                            <CommandList>
                                                <CommandEmpty>No student found.</CommandEmpty>
                                                <CommandGroup>
                                                    {students.map((student) => (
                                                        <CommandItem
                                                            key={student.id}
                                                            value={`${student.firstName} ${student.lastName}`}
                                                            onSelect={() => {
                                                                handleStudentChange(student.id);
                                                                setStudentOpen(false);
                                                            }}
                                                        >
                                                            <Check
                                                                className={cn(
                                                                    "mr-2 h-4 w-4",
                                                                    selectedStudent === student.id ? "opacity-100" : "opacity-0"
                                                                )}
                                                            />
                                                            {student.firstName} {student.lastName}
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
                            {selectedStudent && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.4 }}
                                    className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100 shadow-sm"
                                >
                                    <div className="grid md:grid-cols-3 gap-6">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2.5 rounded-full bg-blue-100 text-blue-700">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">Exam</p>
                                                <p className="text-sm font-semibold text-slate-700">{selectedExamName}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2.5 rounded-full bg-indigo-100 text-indigo-700">
                                                <School className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-indigo-600 font-medium uppercase tracking-wider">Class</p>
                                                <p className="text-sm font-semibold text-slate-700">{selectedClassroomName}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2.5 rounded-full bg-violet-100 text-violet-700">
                                                <User className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-violet-600 font-medium uppercase tracking-wider">Student</p>
                                                <p className="text-sm font-semibold text-slate-700">{selectedStudentName}</p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Results Table */}
                        <AnimatePresence>
                            {selectedStudent && subjectScores.length > 0 && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 30 }}
                                    transition={{ duration: 0.4, delay: 0.1 }}
                                    className="rounded-xl border shadow-sm overflow-hidden"
                                >
                                    <div className="bg-gradient-to-r from-slate-100 to-slate-50 py-3 px-4 border-b">
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="h-5 w-5 text-blue-600" />
                                            <h3 className="font-medium text-slate-800">Subject Scores</h3>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader className="bg-slate-50">
                                            <TableRow>
                                                <TableHead className="w-[40%]">Subject</TableHead>
                                                <TableHead className="w-[15%]">Score</TableHead>
                                                <TableHead className="w-[35%]">Remarks</TableHead>
                                                <TableHead className="w-[10%] text-right">Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {subjectScores.map((subjectScore, index) => (
                                                <TableRow key={subjectScore.subjectId} className="group hover:bg-slate-50 transition-colors">
                                                    <TableCell className="font-medium text-slate-700 flex items-center gap-2">
                                                        <PenTool className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                                                        {subjectScore.subjectName}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            max={100}
                                                            value={subjectScore.score}
                                                            onChange={(e) => handleScoreChange(subjectScore.subjectId, e.target.value)}
                                                            className={`w-24 h-10 border-slate-300 focus:border-blue-400 transition-all font-medium ${getGradeColor(subjectScore.score)}`}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Textarea
                                                            value={subjectScore.remarks}
                                                            onChange={(e) => handleRemarksChange(subjectScore.subjectId, e.target.value)}
                                                            placeholder="Add remarks"
                                                            className="h-10 py-2 border-slate-300 focus:border-blue-400 transition-all resize-none"
                                                            rows={1}
                                                        />
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {subjectScore.saved ? (
                                                            <div className="ml-auto inline-flex items-center px-2 py-1 bg-green-50 text-green-600 rounded-full text-xs font-medium">
                                                                <CheckCircle className="mr-1 h-3.5 w-3.5" />
                                                                Saved
                                                            </div>
                                                        ) : (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => saveSubjectScore(subjectScore.subjectId)}
                                                                disabled={!subjectScore.score || savingSubject === subjectScore.subjectId}
                                                                className="h-8 px-3 border-blue-200 hover:bg-blue-50 hover:text-blue-600 transition-all"
                                                            >
                                                                {savingSubject === subjectScore.subjectId ? (
                                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                ) : (
                                                                    <>
                                                                        <Save className="h-3.5 w-3.5 mr-1" />
                                                                        Save
                                                                    </>
                                                                )}
                                                            </Button>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>

                                    <div className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 border-t">
                                        <div className="flex justify-between items-center">
                                            {/* Progress indicator */}
                                            <div className="flex items-center gap-3 text-sm">
                                                <div className="w-48">
                                                    <Progress 
                                                        value={
                                                            (subjectScores.filter(s => s.saved).length / subjectScores.length) * 100
                                                        } 
                                                        className="h-2"
                                                    />
                                                </div>
                                                <span className="text-slate-600">
                                                    {subjectScores.filter(s => s.saved).length} of {subjectScores.length} saved
                                                </span>
                                            </div>
                                            <Button 
                                                onClick={saveAllScores} 
                                                disabled={loading || subjectScores.every(s => !s.score || s.saved)}
                                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all px-6"
                                            >
                                                {loading ? (
                                                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving All...</>
                                                ) : (
                                                    <>Save All Scores</>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
