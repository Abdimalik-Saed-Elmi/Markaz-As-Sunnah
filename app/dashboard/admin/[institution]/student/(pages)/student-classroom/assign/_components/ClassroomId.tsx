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

interface ClassroomIdSelectProps {
    control: Control<any>;
}

interface Classroom {
    id: string;
    className: string;
    AcademicPeriod: {
        id: string;
        name: string;
        academicYear?: string; // Optional field for academic year
    }; // Optional field for academic year
}

const fetchClassroom = async () => {
    const { data } = await axios.get<Classroom[]>(`${API}/admin/class/classroom`);
    return data;
};

const ClassroomIdSelect = ({ control }: ClassroomIdSelectProps) => {
    const { data: classroom, isLoading, isError } = useQuery({
        queryKey: ['classroom'],
        queryFn: fetchClassroom,
        staleTime: 60 * 1000, // Cache the classroom data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Classroom</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading classroom..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load classroom.</p>;

    return (
        <Controller
            control={control}
            name='classroomId'
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Classroom</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose classroom" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                classroom?.map(classroom => (
                                    <SelectItem key={classroom.id} value={classroom.id}>
                                        {classroom.className} {classroom.AcademicPeriod.academicYear && `(${classroom.AcademicPeriod.academicYear})`}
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

export default ClassroomIdSelect;