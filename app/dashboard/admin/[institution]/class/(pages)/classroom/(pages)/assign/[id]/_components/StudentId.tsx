"use client";
import React, { useState, useEffect } from 'react';
import { Control, Controller } from 'react-hook-form';
import { FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { API } from '@/lib/config';
import { Student } from '@prisma/client';
import MultipleSelector, { Option } from '@/components/ui/MultipleSelector';

interface StudentIdSelectProps {
    control: Control<any>;
}

const fetchStudent = async () => {
    const { data } = await axios.get<Student[]>(`${API}/admin/student`);
    return data;
};

const StudentIdSelect = ({ control }: StudentIdSelectProps) => {
    const { data: students, isLoading, isError } = useQuery({
        queryKey: ['student'],
        queryFn: fetchStudent,
        staleTime: 60 * 1000,
    });

    const [studentOptions, setStudentOptions] = useState<Option[]>([]);
    const [inputValue, setInputValue] = useState('');

    // Transform students to options format
    useEffect(() => {
        if (!students) return;

        const options: Option[] = students.map(student => ({
            label: `${student.firstName} ${student.lastName} (${student.studentId})`,
            value: student.id
        }));

        setStudentOptions(options);
    }, [students]);

    if (isLoading) {
        return (
            <FormItem>
                <FormLabel>Choose Students</FormLabel>
                <div className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground">
                    Loading students...
                </div>
            </FormItem>
        );
    }

    if (isError) return <p>Failed to load students.</p>;

    return (
        <Controller
            control={control}
            name='studentId'
            render={({ field }) => {
                // Convert field value to Option[] format
                const getSelectedOptions = (): Option[] => {
                    if (!field.value || !students) return [];

                    if (typeof field.value === 'string' && field.value) {
                        const student = students.find(s => s.id === field.value);
                        return student ? [{
                            label: `${student.firstName} ${student.lastName} (${student.studentId})`,
                            value: student.id
                        }] : [];
                    }

                    if (Array.isArray(field.value)) {
                        return field.value
                            .map(id => {
                                const student = students.find(s => s.id === id);
                                return student ? {
                                    label: `${student.firstName} ${student.lastName} (${student.studentId})`,
                                    value: student.id
                                } : null;
                            })
                            .filter(Boolean) as Option[];
                    }

                    return [];
                };

                return (
                    <FormItem>
                        <FormLabel className="text-gray-700 font-medium">Students</FormLabel>
                        <MultipleSelector
                            defaultOptions={studentOptions}
                            value={getSelectedOptions()}
                            placeholder="Select students..."
                            onChange={(selected) => {
                                // Maintain compatibility with original format
                                if (selected.length === 1) {
                                    field.onChange(selected[0].value);
                                } else if (selected.length === 0) {
                                    field.onChange("");
                                } else {
                                    field.onChange(selected.map(option => option.value));
                                }
                            }}
                            emptyIndicator={
                                inputValue.trim() ? (
                                    <p className="text-center text-lg leading-10 text-gray-600">
                                        No students match your search
                                    </p>
                                ) : (
                                    <p className="text-center text-lg leading-10 text-gray-600">
                                        No students available
                                    </p>
                                )
                            }
                            onSearchSync={(query) => {
                                // Update input value state
                                setInputValue(query);

                                // Return all options when no query or when component first loads
                                if (!query.trim()) {
                                    return studentOptions || [];
                                }

                                // Filter options when there's a search query
                                const searchTerm = query.toLowerCase().trim();
                                return (studentOptions || []).filter(option =>
                                    option.label.toLowerCase().includes(searchTerm)
                                );
                            }}
                            triggerSearchOnFocus={true} // This ensures options load when component gets focus
                        />

                        <FormMessage className="text-red-500" />
                    </FormItem>
                );
            }}
        />
    );
};

export default StudentIdSelect;
