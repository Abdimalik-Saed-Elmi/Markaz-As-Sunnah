"use client";
import React from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Control, Controller } from 'react-hook-form';
import { FormControl, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { API } from '@/lib/config';

interface SubjectSelectProps {
    control: Control<any>;
    classroomIndex: number;
    subjectIndex: number;
    classroomId: string;
}

const fetchClassroomSubjects = async (classroomId: string) => {
    if (!classroomId) return [];
    const { data } = await axios.get(`${API}/admin/class/classroom-subject/by-classroom/${classroomId}`);
    return data;
};

const SubjectSelect = ({ control, classroomIndex, subjectIndex, classroomId }: SubjectSelectProps) => {
    const { data: subjects, isLoading, isError } = useQuery({
        queryKey: ['classroomSubjects', classroomId],
        queryFn: () => fetchClassroomSubjects(classroomId),
        enabled: !!classroomId,
        staleTime: 60 * 1000, // Cache the subjects data for 1 minute
    });

    return (
        <Controller
            control={control}
            name={`classrooms.${classroomIndex}.subjects.${subjectIndex}.classroomSubjectId`}
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormControl>
                        <Select 
                            value={field.value} 
                            onValueChange={field.onChange}
                            disabled={!classroomId || isLoading}
                        >
                            <SelectTrigger className="h-10 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm">
                                <SelectValue placeholder={
                                    !classroomId 
                                        ? "Select classroom first" 
                                        : isLoading 
                                            ? "Loading subjects..." 
                                            : "Select subject"
                                } />
                            </SelectTrigger>
                            <SelectContent className="rounded-lg border border-gray-200 shadow-md">
                                {subjects?.map((subject: any) => (
                                    <SelectItem 
                                        key={subject.id} 
                                        value={subject.id}
                                        className="transition-colors duration-200 hover:bg-indigo-50"
                                    >
                                        {subject.subject.subjectName} 
                                        {subject.subject.subjectCode && ` (${subject.subject.subjectCode})`}
                                    </SelectItem>
                                ))}
                                {isError && <SelectItem value="error" disabled>Failed to load subjects</SelectItem>}
                                {subjects?.length === 0 && !isLoading && <SelectItem value="empty" disabled>No subjects available</SelectItem>}
                            </SelectContent>
                        </Select>
                    </FormControl>
                    <FormMessage className="text-red-500" />
                </FormItem>
            )}
        />
    );
}

export default SubjectSelect;