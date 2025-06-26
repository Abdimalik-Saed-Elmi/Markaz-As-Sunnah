"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const examResultSchema = z.object({
  examId: z.string().min(1, "Please select an exam"),
  classroomId: z.string().min(1, "Please select a classroom"),
  studentId: z.string().min(1, "Please select a student"),
  subjectId: z.string().min(1, "Please select a subject"),
  score: z.number().min(0).max(100),
  remarks: z.string().optional(),
});

type ExamResultForm = z.infer<typeof examResultSchema>;

export default function ExamResultsPage() {
  const [loading, setLoading] = useState(false);
  const [classrooms, setClassrooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const form = useForm<ExamResultForm>({
    resolver: zodResolver(examResultSchema),
    defaultValues: {
      score: 0,
      remarks: "",
    },
  });

  const onSubmit = async (data: ExamResultForm) => {
    try {
      setLoading(true);
      const response = await fetch("/api/exams/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to submit exam result");
      }

      toast.success("Exam result submitted successfully");
      form.reset();
    } catch (error) {
      toast.error("Failed to submit exam result");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleExamChange = async (examId: string) => {
    try {
      const response = await fetch(`/api/exams/${examId}/classrooms`);
      if (!response.ok) throw new Error("Failed to fetch classrooms");
      const data = await response.json();
      setClassrooms(data);
    } catch (error) {
      toast.error("Failed to fetch classrooms");
      console.error(error);
    }
  };

  const handleClassroomChange = async (classroomId: string) => {
    try {
      const [studentsResponse, subjectsResponse] = await Promise.all([
        fetch(`/api/classrooms/${classroomId}/students`),
        fetch(`/api/classrooms/${classroomId}/subjects`),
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
      toast.error("Failed to fetch classroom data");
      console.error(error);
    }
  };

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader>
          <CardTitle>Enter Exam Results</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="examId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exam</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        handleExamChange(value);
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an exam" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {/* Exam options will be populated from API */}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="classroomId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Classroom</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        handleClassroomChange(value);
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a classroom" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {classrooms.map((classroom: any) => (
                          <SelectItem key={classroom.id} value={classroom.id}>
                            {classroom.className}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="studentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a student" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {students.map((student: any) => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.firstName} {student.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subjectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {subjects.map((subject: any) => (
                          <SelectItem key={subject.id} value={subject.id}>
                            {subject.subjectName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Score</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseFloat(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Submit Result"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
} 