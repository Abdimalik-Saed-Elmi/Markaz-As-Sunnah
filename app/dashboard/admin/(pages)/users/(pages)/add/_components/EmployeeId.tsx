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
import { Employees } from '@prisma/client';

interface EmployeeIdSelectProps {
    control: Control<any>;
}

const fetchEmployees = async () => {
    const { data } = await axios.get<Employees[]>(`${API}/admin/employees`);
    return data;
};

const EmployeeIdSelect = ({ control }: EmployeeIdSelectProps) => {
    const { data: employees, isLoading, isError } = useQuery({
        queryKey: ['employees'],
        queryFn: fetchEmployees,
        staleTime: 60 * 1000, // Cache the employees data for 1 minute
    });

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Employees</FormLabel>
                <Select>
                    <SelectTrigger>
                        <SelectValue placeholder="Loading employees..." />
                    </SelectTrigger>
                </Select>
            </FormItem>
        );
    }
    if (isError) return <p>Failed to load employees.</p>;

    return (
        <Controller
            control={control}
            name='employeeId'
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Choose Employees</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose employees" />
                        </SelectTrigger>
                        <SelectContent>
                            {
                                employees?.map(employees => (
                                    <SelectItem key={employees.id} value={employees.id}>
                                        {employees.name}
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

export default EmployeeIdSelect;