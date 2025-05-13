"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CheckCircle2, XCircle, Clock, Users, GraduationCap, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { useQuery } from "@tanstack/react-query";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  attendanceStatus?: "present" | "absent" | "late";
}

interface Class {
  id: string;
  name: string;
  students: Student[];
}

interface AttendanceRecord {
  studentId: string;
  status: "present" | "absent" | "late";
}

const AttendanceManager = () => {
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  // Fetch classes
  const { data: classes = [] } = useQuery<Class[]>({
    queryKey: ["classes"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/classes`);
      return response.data;
    },
  });

  // Fetch attendance data
  const { data: attendanceData, refetch: refetchAttendance } = useQuery<AttendanceRecord[]>({
    queryKey: ["attendance", selectedClass, selectedDate],
    queryFn: async () => {
      if (!selectedClass) return [];
      const response = await axios.get(`${API}/admin/attendance`, {
        params: {
          classId: selectedClass,
          date: format(selectedDate, "yyyy-MM-dd"),
        },
      });
      return response.data;
    },
    enabled: !!selectedClass,
  });

  // Update local state when attendance data changes
  useEffect(() => {
    if (attendanceData && selectedClass) {
      const updatedClasses = classes.map((cls: Class) => {
        if (cls.id === selectedClass) {
          return {
            ...cls,
            students: cls.students.map((student: Student) => {
              const attendance = attendanceData.find(
                (a: AttendanceRecord) => a.studentId === student.id
              );
              return {
                ...student,
                attendanceStatus: attendance?.status || undefined,
              };
            }),
          };
        }
        return cls;
      });
      // Update classes state
    }
  }, [attendanceData, selectedClass]);

  const handleAttendanceChange = (studentId: string, status: "present" | "absent" | "late") => {
    const updatedClasses = classes.map((cls: Class) => ({
      ...cls,
      students: cls.students.map((student: Student) =>
        student.id === studentId ? { ...student, attendanceStatus: status } : student
      ),
    }));
    // Update state with new attendance data
  };

  const handleSaveAttendance = async () => {
    setLoading(true);
    try {
      const selectedClassData = classes.find((cls: Class) => cls.id === selectedClass);
      if (!selectedClassData) throw new Error("Class not found");

      await axios.post(`${API}/admin/attendance`, {
        classId: selectedClass,
        date: format(selectedDate, "yyyy-MM-dd"),
        attendance: selectedClassData.students.map((student: Student) => ({
          studentId: student.id,
          status: student.attendanceStatus,
        })),
      });

      toast.success("Attendance saved successfully!");
      refetchAttendance();
    } catch (error) {
      toast.error("Failed to save attendance");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
            <p className="mt-2 text-gray-600">Track and manage student attendance by class</p>
          </div>
          <div className="flex items-center space-x-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-[240px] justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select Class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="bg-white/80 backdrop-blur-md shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <GraduationCap className="h-6 w-6 text-indigo-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {classes.find((cls) => cls.id === selectedClass)?.name || "Select a Class"}
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    {format(selectedDate, "EEEE, MMMM d, yyyy")}
                  </CardDescription>
                </div>
              </div>
              <Button
                onClick={handleSaveAttendance}
                disabled={loading || !selectedClass}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              >
                {loading ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Attendance
                  </>
                )}
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {selectedClass ? (
                <div className="grid gap-4">
                  {classes
                    .find((cls) => cls.id === selectedClass)
                    ?.students.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
                            <Users className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">
                              {student.firstName} {student.lastName}
                            </h3>
                            <p className="text-sm text-gray-500">{student.studentId}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant={student.attendanceStatus === "present" ? "default" : "outline"}
                            size="sm"
                            className={cn(
                              "transition-all duration-200",
                              student.attendanceStatus === "present" &&
                                "bg-green-500 hover:bg-green-600 text-white"
                            )}
                            onClick={() => handleAttendanceChange(student.id, "present")}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Present
                          </Button>
                          <Button
                            variant={student.attendanceStatus === "late" ? "default" : "outline"}
                            size="sm"
                            className={cn(
                              "transition-all duration-200",
                              student.attendanceStatus === "late" &&
                                "bg-amber-500 hover:bg-amber-600 text-white"
                            )}
                            onClick={() => handleAttendanceChange(student.id, "late")}
                          >
                            <Clock className="h-4 w-4 mr-2" />
                            Late
                          </Button>
                          <Button
                            variant={student.attendanceStatus === "absent" ? "default" : "outline"}
                            size="sm"
                            className={cn(
                              "transition-all duration-200",
                              student.attendanceStatus === "absent" &&
                                "bg-red-500 hover:bg-red-600 text-white"
                            )}
                            onClick={() => handleAttendanceChange(student.id, "absent")}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Absent
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <GraduationCap className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Class</h3>
                  <p className="text-gray-500">Choose a class to manage attendance</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AttendanceManager; 