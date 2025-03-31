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
import { FormItem, FormLabel } from '@/components/ui/form';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { API } from '@/lib/config';
import { Teacher } from '@prisma/client';

interface TeacherIdSelectProps {
    control: Control<any>;
}

const fetchTeacher = async () => {
    const { data } = await axios.get<Teacher[]>(`${API}/admin/teacher`);
    return data;
};

const TeacherIdSelect = ({ control }: TeacherIdSelectProps) => {
    const { data: teacher, isLoading, isError } = useQuery({
        queryKey: ['teacher'],
        queryFn: fetchTeacher,
        staleTime: 60 * 1000, // Cache the teacher data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Teacher</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading teacher..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load teacher.</p>;

    return (
        <Controller
            control={control}
            name='teacherId'
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Teacher</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose teacher" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                teacher?.map(teacher => (
                                    <SelectItem key={teacher.id} value={teacher.id}>
                                        {teacher.firstName} {teacher.lastName}
                                    </SelectItem>
                                ))
                            }
                        </SelectContent>
                    </Select>
                </FormItem>
            )}
        />
    );
}

export default TeacherIdSelect;