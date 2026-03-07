"use client";
import React, { useState, useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  FormField,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import axios from "axios";
import { API } from "@/lib/config";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  createClassroomSubjectSchema
} from "@/app/validationSchema/classroomSubjectSchema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ClassroomIdSelect from "./ClassroomId";
import SubjectIdSelect from "./SubjectId";
import TeacherIdSelect from "./TeacherId";
import { AssignClassroomSubjectsSchema } from "@/app/validationSchema/AssignClassroomSubjectsSchema";

const SCHEDULE_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const SLOT_SEP = ", ";

type ScheduleSlot = { day: string; time: string };

function parseOneSlot(s: string): ScheduleSlot {
  try {
    const t = s.trim();
    if (!t) return { day: "", time: "" };
    const parts = t.split(/\s+/);
    const first = parts[0];
    const day = first && SCHEDULE_DAYS.includes(first as (typeof SCHEDULE_DAYS)[number]) ? first : "";
    const timePart = parts[1] ?? "";
    const time = /^\d{1,2}:\d{2}(:\d{2})?$/.test(timePart) ? timePart.slice(0, 5) : "";
    return { day, time };
  } catch {
    return { day: "", time: "" };
  }
}

function parseScheduleSlots(schedule: string | undefined | null): ScheduleSlot[] {
  try {
    if (schedule == null || typeof schedule !== "string" || !schedule.trim()) return [{ day: "", time: "" }];
    const parts = schedule.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) return [{ day: "", time: "" }];
    return parts.map(parseOneSlot);
  } catch {
    return [{ day: "", time: "" }];
  }
}

function formatScheduleSlots(slots: ScheduleSlot[]): string {
  const out = slots
    .filter((s) => s.day && s.time)
    .map((s) => `${s.day} ${s.time}`)
    .join(SLOT_SEP);
  return out;
}

function ScheduleFields({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const safeValue = value != null && typeof value === "string" ? value : "";
  const [slots, setSlots] = useState<ScheduleSlot[]>(() => parseScheduleSlots(safeValue));

  useEffect(() => {
    const parsed = parseScheduleSlots(safeValue);
    const formattedFromValue = formatScheduleSlots(parsed);
    setSlots((prev) => {
      const formattedFromPrev = formatScheduleSlots(prev);
      if (formattedFromValue === formattedFromPrev && prev.length >= parsed.length) return prev;
      return parsed.length > 0 ? parsed : [{ day: "", time: "" }];
    });
  }, [safeValue]);

  const updateSlot = (index: number, updates: Partial<ScheduleSlot>) => {
    const next = slots.map((s, i) => (i === index ? { ...s, ...updates } : s));
    setSlots(next);
    onChange(formatScheduleSlots(next));
  };

  const addSlot = () => {
    const next = [...slots, { day: "", time: "" }];
    setSlots(next);
    onChange(formatScheduleSlots(next));
  };

  const removeSlot = (index: number) => {
    if (slots.length <= 1) {
      const empty = [{ day: "", time: "" }];
      setSlots(empty);
      onChange("");
      return;
    }
    const next = slots.filter((_, i) => i !== index);
    setSlots(next);
    onChange(formatScheduleSlots(next));
  };

  return (
    <div className="flex flex-col gap-2">
      {slots.map((slot, index) => (
        <div key={index} className="flex items-center gap-2">
          <div className="grid grid-cols-2 gap-2 flex-1 min-w-0">
            <Select
              value={slot.day || "_none"}
              onValueChange={(v) => updateSlot(index, { day: v === "_none" ? "" : v })}
              disabled={disabled}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_none">Select day</SelectItem>
                {SCHEDULE_DAYS.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="time"
              value={slot.time ?? ""}
              onChange={(e) => updateSlot(index, { time: e.target.value })}
              disabled={disabled}
              className="w-full"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-red-500 hover:text-red-700 hover:bg-red-50"
            onClick={() => removeSlot(index)}
            disabled={disabled || slots.length <= 1}
            aria-label="Remove time slot"
          >
            ✕
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-full mt-1"
        onClick={addSlot}
        disabled={disabled}
      >
        + Add another time slot
      </Button>
    </div>
  );
}

// Define the form input type based on the classroom subject schema
type Assignment = {
  subjectId: string;
  teacherId: string;
  schedule: string;
};

type FormValues = {
  classroomId: string;
  assignments: Assignment[];
};


const ClassroomSubjectRegisterForm = ({ classroomSubject }: { classroomSubject?: any }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({

    resolver: zodResolver(AssignClassroomSubjectsSchema),
    defaultValues: {
      classroomId: classroomSubject?.classroomId || "",
      assignments: [{ subjectId: classroomSubject?.subjectId || "",  
        teacherId: classroomSubject?.teacherId || "", 
        schedule: classroomSubject?.schedule || "" }],
    },
  });

  const { control } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "assignments",
  });

  console.log("Form values:", form.getValues());
  const onSubmit = async (values: FormValues) => {
    setLoading(true);

    try {
      const response = classroomSubject
        ? await axios.patch(`${API}/admin/class/classroom-subject/${classroomSubject.id}`, values)
        : await axios.post(`${API}/admin/class/classroom-subject`, values);
      queryClient.invalidateQueries({ queryKey: ["classroom-subject"] });
      toast.success(classroomSubject ? "Successfully updated classroom subject" : "Successfully created classroom subject");
      router.push("/dashboard/admin/class/classroom-subject");
    } catch (error: any) {
      console.log("error occurred", error);
      toast.error(error.response?.data?.error || "An error occurred while processing your request");
    } finally {
      setLoading(false);
    }
  };

  const isUpdate = !!classroomSubject;

  return (
    <>
      <div className="mb-8 max-w-4xl mx-auto">
        <button
          onClick={() => router.back()}
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300 ease-out"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="font-semibold">Back to classroom subjects</span>
        </button>
      </div>

      <Card className="max-w-4xl mx-auto my-8 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
        <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
        <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
              {classroomSubject ? 'Edit Classroom Subject' : 'Assign New Subject to Classroom'}
            </CardTitle>
          </div>
          <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
            {classroomSubject ? 'Update the subject assignment details' : 'Assign a subject to a classroom with a teacher and schedule'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-10 px-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-7">
                <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    Subject Assignment Information
                  </h3>

                  <div className="grid gap-6">
                    <FormField
                      control={control}
                      name="classroomId"
                      render={() => (
                        <FormItem>
                          <ClassroomIdSelect control={control} />
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {fields.map((field, index) => (
                      <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 border p-4 rounded-lg shadow-sm relative">
                        <FormField
                          control={control}
                          name={`assignments.${index}.subjectId`}
                          render={() => (
                            <FormItem>
                              <SubjectIdSelect control={control} name={`assignments.${index}.subjectId`} />
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`assignments.${index}.teacherId`}
                          render={() => (
                            <FormItem>
                              <TeacherIdSelect control={control} name={`assignments.${index}.teacherId`} />
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={control}
                          name={`assignments.${index}.schedule`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Schedule (Optional)</FormLabel>
                              <FormControl>
                                <ScheduleFields
                                  value={field.value || ""}
                                  onChange={field.onChange}
                                  disabled={form.formState.isSubmitting}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}

                    <Button
                      type="button"
                      onClick={() => append({ subjectId: "", teacherId: "", schedule: "" })}
                      className="mt-4"
                    >
                      + Add Another Assignment
                    </Button>

                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-10">
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center px-8 py-6 rounded-xl text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-3" />
                      {isUpdate ? "Updating Assignment..." : "Creating Assignment..."}
                    </>
                  ) : isUpdate ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Update Assignment
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Assign Subject
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
            borderRadius: '10px',
            padding: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: 'white',
            },
            style: {
              border: '1px solid #10B981',
              padding: '16px',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: 'white',
            },
            style: {
              border: '1px solid #EF4444',
              padding: '16px',
            },
          },
        }}
      />
    </>
  );
};

export default ClassroomSubjectRegisterForm;
