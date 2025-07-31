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
import { AcademicPeriod } from '@prisma/client';

interface AcademicPeriodIdSelectProps {
    control: Control<any>;
}

const fetchAcademicPeriod = async () => {
    const { data } = await axios.get<AcademicPeriod[]>(`${API}/admin/class/academic-period`);
    return data;
};

const AcademicPeriodIdSelect = ({ control }: AcademicPeriodIdSelectProps) => {
    const { data: academicPeriod, isLoading, isError } = useQuery({
        queryKey: ['academic-periods'],
        queryFn: fetchAcademicPeriod,
        staleTime: 60 * 1000, // Cache the academicPeriod data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose AcademicPeriod</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading Academic Period..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load academicPeriod.</p>;

    return (
        <Controller
            control={control}
            name='academicPeriodId'
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">AcademicPeriod</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose Academic Period" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                academicPeriod?.map(academicPeriod => (
                                    <SelectItem key={academicPeriod.id} value={academicPeriod.id}>
                                        {academicPeriod.academicYear} ({academicPeriod.term})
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

export default AcademicPeriodIdSelect;