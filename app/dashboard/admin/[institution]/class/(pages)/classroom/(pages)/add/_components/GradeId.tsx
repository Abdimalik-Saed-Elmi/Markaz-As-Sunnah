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
import { Grade } from '@prisma/client';

interface GradeIdSelectProps {
    control: Control<any>;
}

const fetchGrade = async () => {
    const { data } = await axios.get<Grade[]>(`${API}/admin/class/grade`);
    return data;
};

const GradeIdSelect = ({ control }: GradeIdSelectProps) => {
    const { data: grade, isLoading, isError } = useQuery({
        queryKey: ['grade'],
        queryFn: fetchGrade,
        staleTime: 60 * 1000, // Cache the grade data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Branch</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading branch..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load branch.</p>;

    return (
        <Controller
            control={control}
            name='gradeId'
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Branch</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose branch" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                grade?.map(grade => (
                                    <SelectItem key={grade.id} value={grade.id}>
                                        {grade.gradeName}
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

export default GradeIdSelect;