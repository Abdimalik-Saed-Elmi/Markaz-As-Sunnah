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
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { API } from '@/lib/config';
import { Loader2 } from 'lucide-react';

interface ExistingParentSelectProps {
    control: Control<any>;
}

const fetchParents = async () => {
    const { data } = await axios.get(`${API}/admin/parent`);
    return data;
};

const ExistingParentSelect = ({ control }: ExistingParentSelectProps) => {
    const { data: parents, isLoading, isError } = useQuery({
        queryKey: ['parent'],
        queryFn: fetchParents,
        staleTime: 60 * 1000, // Cache the data for 1 minute
    });

    return (
        <Controller
            control={control}
            name="parentId"
            render={({ field }) => (
                <Select 
                    value={field.value ?? ""} 
                    onValueChange={field.onChange}
                >
                    <SelectTrigger className="h-10">
                        {isLoading ? (
                            <div className="flex items-center">
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                <span>Loading parents...</span>
                            </div>
                        ) : (
                            <SelectValue placeholder="Select a parent" />
                        )}
                    </SelectTrigger>
                    <SelectContent>
                        {isError && (
                            <SelectItem value="error" disabled>
                                Failed to load parents
                            </SelectItem>
                        )}
                        {!isLoading && !isError && parents?.length === 0 && (
                            <SelectItem value="none" disabled>
                                No parents found
                            </SelectItem>
                        )}
                        {parents?.map((parent: any) => (
                            <SelectItem key={parent.id} value={parent.id}>
                                {parent.firstName} {parent.lastName} - {parent.email}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        />
    );
};

export default ExistingParentSelect;