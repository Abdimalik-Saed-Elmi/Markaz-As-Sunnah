"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { API } from '@/lib/config';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Loading from '@/app/loading';

const addExamResultSchema = z.object({
  examSubjectId: z.string().min(1, 'Please select an exam subject'),
  studentId: z.string().min(1, 'Please select a student'),
  score: z.number().min(0).max(100),
  grade: z.string().optional(),
  remarks: z.string().optional(),
});

type AddExamResultValues = z.infer<typeof addExamResultSchema>;

const AddExamResult = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<AddExamResultValues>({
    resolver: zodResolver(addExamResultSchema),
    defaultValues: {
      score: 0,
      grade: '',
      remarks: '',
    },
  });

  // Fetch teacher's exam subjects
  const { data: examSubjects, isLoading: subjectsLoading } = useQuery({
    queryKey: ['teacher-exam-subjects'],
    queryFn: async () => {
      const response = await axios.get(`${API}/teacher/exam/subjects`);
      return response.data;
    },
  });

  // Fetch students in teacher's classes
  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['teacher-students'],
    queryFn: async () => {
      const response = await axios.get(`${API}/teacher/students`);
      return response.data;
    },
  });

  const addResultMutation = useMutation({
    mutationFn: async (data: AddExamResultValues) => {
      const response = await axios.post(`${API}/teacher/exam/results`, data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Exam result added successfully!');
      queryClient.invalidateQueries({ queryKey: ['exam-grading'] });
      router.push('/dashboard/teacher/exam/grading');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to add exam result');
    },
  });

  const onSubmit = (data: AddExamResultValues) => {
    addResultMutation.mutate(data);
  };

  if (subjectsLoading || studentsLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Add Exam Result</h1>
        <p className="text-gray-600 mt-1">Add exam results for students in your classes.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exam Result Details</CardTitle>
          <CardDescription>
            Enter the exam result information for the student
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="examSubjectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exam Subject</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an exam subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {examSubjects?.map((subject: any) => (
                          <SelectItem key={subject.id} value={subject.id}>
                            {subject.examName} - {subject.subjectName} ({subject.classroomName})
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a student" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {students?.map((student: any) => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.firstName} {student.lastName} - {student.classroomName}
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
                    <FormLabel>Score (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="grade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grade (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g., A, B, C, D, F" />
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
                    <FormLabel>Remarks (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Additional comments or feedback..."
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={addResultMutation.isPending}
                  className="flex-1"
                >
                  {addResultMutation.isPending ? 'Adding Result...' : 'Add Result'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddExamResult; 