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
import { Subject } from '@prisma/client';

interface SubjectIdSelectProps {
    control: Control<any>;
}

const fetchSubject = async () => {
    const { data } = await axios.get<Subject[]>(`${API}/admin/class/subject`);
    return data;
};

const SubjectIdSelect = ({ control }: SubjectIdSelectProps) => {
    const { data: subject, isLoading, isError } = useQuery({
        queryKey: ['subject'],
        queryFn: fetchSubject,
        staleTime: 60 * 1000, // Cache the subject data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Subject</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading subject..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load subject.</p>;

    return (
        <Controller
            control={control}
            name='subjectId'
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Subject</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose subject" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                subject?.map(subject => (
                                    <SelectItem key={subject.id} value={subject.id}>
                                        {subject.subjectName} {subject.subjectCode && `(${subject.subjectCode})`}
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

export default SubjectIdSelect;