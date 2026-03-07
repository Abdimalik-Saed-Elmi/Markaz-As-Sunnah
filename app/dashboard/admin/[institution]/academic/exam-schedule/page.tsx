"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { toast } from "sonner";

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

interface ExamSchedule {
  id: string;
  examId: string;
  classroomId: string;
  subjectId: string;
  date: string;
  startTime: string;
  endTime: string;
  exam: Exam;
  classroom: Classroom;
  subject: {
    subjectName: string;
  };
}

export default function ExamSchedulePage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [subjects, setSubjects] = useState<{ id: string; subjectId: string; subjectName: string; subjectCode?: string }[]>([]);
  const [schedules, setSchedules] = useState<ExamSchedule[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form state
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [selectedClassroom, setSelectedClassroom] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");

  useEffect(() => {
    fetchExams();
    fetchSchedules();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await fetch("/api/exams");
      if (!response.ok) throw new Error("Failed to fetch exams");
      const data = await response.json();
      setExams(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await fetch("/api/exams/schedule");
      if (!response.ok) throw new Error("Failed to fetch schedules");
      const data = await response.json();
      setSchedules(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleExamChange = async (examId: string) => {
    setSelectedExam(examId);
    setSelectedClassroom("");
    setSelectedSubject("");
    setSubjects([]);
    try {
      const response = await fetch(`/api/exams/${examId}/classrooms`);
      if (!response.ok) throw new Error("Failed to fetch classrooms");
      const data = await response.json();
      setClassrooms(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleClassroomChange = async (classroomId: string) => {
    setSelectedClassroom(classroomId);
    setSelectedSubject("");
    if (!selectedExam || !classroomId) {
      setSubjects([]);
      return;
    }
    try {
      const response = await fetch(`/api/admin/exams/${selectedExam}/classrooms/${classroomId}/subjects`);
      if (!response.ok) throw new Error("Failed to fetch subjects");
      const data = await response.json();
      setSubjects(data);
    } catch (error) {
      console.error(error);
      setSubjects([]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedExam || !selectedClassroom || !selectedSubject || !selectedDate || !startTime || !endTime) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/exams/schedule", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          examId: selectedExam,
          classroomId: selectedClassroom,
          subjectId: selectedSubject,
          date: format(selectedDate, "yyyy-MM-dd"),
          startTime,
          endTime,
        }),
      });

      if (!response.ok) throw new Error("Failed to create schedule");

      toast.success("Schedule created successfully");
      setIsCreateDialogOpen(false);
      fetchSchedules();
    } catch (error) {
      toast.error("Failed to create schedule");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getSchedulesForDate = (date: Date) => {
    return schedules.filter(
      (schedule) => schedule.date === format(date, "yyyy-MM-dd")
    );
  };

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Exam Schedule</CardTitle>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>Create Schedule</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Exam Schedule</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label>Exam</Label>
                  <Select
                    value={selectedExam}
                    onValueChange={handleExamChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select an exam" />
                    </SelectTrigger>
                    <SelectContent>
                      {exams.map((exam) => (
                        <SelectItem key={exam.id} value={exam.id}>
                          {exam.name} ({exam.examType.name})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Classroom</Label>
                  <Select
                    value={selectedClassroom}
                    onValueChange={handleClassroomChange}
                    disabled={!selectedExam}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a classroom" />
                    </SelectTrigger>
                    <SelectContent>
                      {classrooms.map((classroom) => (
                        <SelectItem key={classroom.id} value={classroom.id}>
                          {classroom.grade.gradeName} - {classroom.className}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select
                    value={selectedSubject}
                    onValueChange={setSelectedSubject}
                    disabled={!selectedClassroom || subjects.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map((subj) => (
                        <SelectItem key={subj.id} value={subj.subjectId}>
                          {subj.subjectName}
                          {subj.subjectCode ? ` (${subj.subjectCode})` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Date</Label>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="rounded-md border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSubmit} disabled={loading}>
                    {loading ? "Creating..." : "Create Schedule"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border"
              />
            </div>
            <div>
              {selectedDate && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">
                    Schedule for {format(selectedDate, "MMMM d, yyyy")}
                  </h3>
                  {getSchedulesForDate(selectedDate).length > 0 ? (
                    <div className="space-y-2">
                      {getSchedulesForDate(selectedDate).map((schedule) => (
                        <Card key={schedule.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-medium">
                                  {schedule.exam.name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {schedule.classroom.grade.gradeName} -{" "}
                                  {schedule.classroom.className}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {schedule.subject.subjectName}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm">
                                  {schedule.startTime} - {schedule.endTime}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No schedules for this date</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 