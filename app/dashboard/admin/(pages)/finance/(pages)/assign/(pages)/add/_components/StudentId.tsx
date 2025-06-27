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
import { Student } from '@prisma/client';

interface StudentIdSelectProps {
    control: Control<any>;
}
 
const fetchStudent = async () => {
    const { data } = await axios.get<Student[]>(`${API}/admin//student`);
    return data;
};

const StudentIdSelect = ({ control }: StudentIdSelectProps) => {
    const { data: student, isLoading, isError } = useQuery({
        queryKey: ['student'],
        queryFn: fetchStudent,
        staleTime: 60 * 1000, // Cache the student data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Student</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading student..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load student.</p>;

    return (
        <Controller
            control={control}
            name='studentId'
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Student</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose student" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                student?.map(student => (
                                    <SelectItem key={student.id} value={student.id}>
                                        {student.firstName} {student.lastName} ({student.studentId})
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

export default StudentIdSelect;