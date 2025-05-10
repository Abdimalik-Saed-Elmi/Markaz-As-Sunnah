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
import { Parent } from '@prisma/client';

interface ParentIdSelectProps {
    control: Control<any>;
}

const fetchParent = async () => {
    const { data } = await axios.get<Parent[]>(`${API}/admin/parent`);
    return data;
};

const ParentIdSelect = ({ control }: ParentIdSelectProps) => {
    const { data: parent, isLoading, isError } = useQuery({
        queryKey: ['parent'],
        queryFn: fetchParent,
        staleTime: 60 * 1000, // Cache the parent data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Parent</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading parent..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load parent.</p>;

    return (
        <Controller
            control={control}
            name='parentId'
            render={({ field }) => (
                <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200">Parent</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose parent" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                parent?.map(parent => (
                                    <SelectItem key={parent.id} value={parent.id}>
                                        {parent.firstName} {parent.lastName}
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

export default ParentIdSelect;