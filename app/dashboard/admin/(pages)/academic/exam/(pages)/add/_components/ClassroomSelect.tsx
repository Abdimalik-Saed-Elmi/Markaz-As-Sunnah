// app/dashboard/admin/academic/exam/components/ClassroomSelect.tsx
"use client";
import React from "react";
import { Control, Controller } from "react-hook-form";
import { FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import axios from "axios";
import { API } from "@/lib/config";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";

interface Classroom {
  id: string;
  className: string;
  AcademicPeriod: {
    id: string;
    name: string;
    academicYear: string;
  };
}
const fetchClassrooms = async () => {
  const { data } = await axios.get<Classroom[]>(`${API}/admin/class/classroom/academic-period`);
  return data;
};

const ClassroomSelect = ({ control }: { control: Control<any> }) => {
  const { data: classrooms, isLoading, isError } = useQuery({
    queryKey: ['active-academic-classrooms'],
    queryFn: fetchClassrooms,
    staleTime: 60 * 1000,
  });

  return (
    <Controller
      control={control}
      name="classrooms"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Select Classrooms</FormLabel>
          <FormControl>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* All Classrooms Option */}
              <div
                className={`p-4 rounded-lg border cursor-pointer transition-colors
                  ${field.value === 'all' 
                    ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-500' 
                    : 'bg-white border-gray-200 hover:border-indigo-300'}
                `}
                onClick={() => field.onChange('all')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">All Classrooms</p>
                    <p className="text-sm text-muted-foreground">Include all active classrooms in current academic period</p>
                  </div>
                  {field.value === 'all' && <Check className="h-5 w-5 text-indigo-600" />}
                </div>
              </div>

              {/* Individual Classrooms */}
              {classrooms?.map((classroom) => (
                <div
                  key={classroom.id}
                  className={`p-4 rounded-lg border cursor-pointer transition-colors
                    ${(Array.isArray(field.value) && field.value.includes(classroom.id))
                      ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-500' 
                      : 'bg-white border-gray-200 hover:border-indigo-300'}
                  `}
                  onClick={() => {
                    const currentValue = field.value === 'all' ? [] : [...(field.value || [])];
                    const newValue = currentValue.includes(classroom.id)
                      ? currentValue.filter((id: string) => id !== classroom.id)
                      : [...currentValue, classroom.id];
                    
                    field.onChange(newValue.length === classrooms.length ? 'all' : newValue);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{classroom.className}</p>
                      <p className="text-sm text-muted-foreground">{classroom.className} {classroom.AcademicPeriod.academicYear}</p>
                    </div>
                    {(Array.isArray(field.value) && field.value.includes(classroom.id)) && (
                      <Check className="h-5 w-5 text-indigo-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default ClassroomSelect;