"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Save,
  Plus,
  Search,
  AlertCircle,
  Info
} from "lucide-react";
import Link from "next/link";

interface Student {
  id: string;
  studentId: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    profilePicture?: string;
  };
}

interface Classroom {
  id: string;
  className: string;
  grade: {
    id: string;
    gradeName: string;
  };
}

interface AttendanceRecord {
  studentId: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | "MEDICAL_LEAVE" | "AUTHORIZED_ABSENCE" | "UNAUTHORIZED_ABSENCE" | "SCHOOL_ACTIVITY" | "SUSPENDED";
  reason?: string;
  notes?: string;
  timeIn?: string;
}

export default function AddAttendancePage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const classroomId = params.classroomId as string;

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch classroom details
  const { data: classroom } = useQuery<Classroom>({
    queryKey: ["classroom", classroomId],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/class/classroom/${classroomId}`);
      return response.data;
    },
    enabled: !!classroomId,
  });

  // Fetch students for the classroom
  const { data: students = [], isLoading: studentsLoading } = useQuery<Student[]>({
    queryKey: ["students", classroomId],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/student-classroom/${classroomId}`);
      return response.data;
    },
    enabled: !!classroomId,
  });

  // Filter students based on search query
  const filteredStudents = useMemo(() => {
    if (!searchQuery) return students;
    
    return students.filter(student => 
      `${student.student.firstName} ${student.student.lastName}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      student.student.studentId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  // Initialize attendance records when students are loaded
  useEffect(() => {
    if (students.length > 0) {
      const initialRecords = students.map(student => ({
        studentId: student.student.id,
        status: "PRESENT" as const,
        reason: "",
        notes: "",
        timeIn: ""
      }));
      setAttendanceRecords(initialRecords);
    }
  }, [students]);

  // Update attendance record
  const updateAttendanceRecord = (studentId: string, field: keyof AttendanceRecord, value: any) => {
    setAttendanceRecords(prev =>
      prev.map(record =>
        record.studentId === studentId
          ? { ...record, [field]: value }
          : record
      )
    );
  };

  // Save attendance mutation
  const saveAttendanceMutation = useMutation({
    mutationFn: async (data: { classroomId: string; date: string; attendance: AttendanceRecord[] }) => {
      const response = await axios.post(`${API}/admin/attendance`, data);
      return response.data;
    },
    onSuccess: (data) => {
      const { created, updated } = data;
      const totalCount = (created?.length || 0) + (updated?.length || 0);
      toast.success(`Attendance saved successfully (${totalCount} records)`);
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      router.push(`/dashboard/admin/student/attendance`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to save attendance");
    },
  });

  const handleSaveAttendance = async () => {
    setLoading(true);
    try {
      const payload = {
        classroomId,
        date: format(selectedDate, "yyyy-MM-dd"),
        attendance: attendanceRecords
      };
      
      await saveAttendanceMutation.mutateAsync(payload);
    } catch (error) {
      console.error("Error saving attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "PRESENT":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Present</Badge>;
      case "ABSENT":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Absent</Badge>;
      case "LATE":
        return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Late</Badge>;
      case "EXCUSED":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Excused</Badge>;
      case "MEDICAL_LEAVE":
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Medical Leave</Badge>;
      case "SCHOOL_ACTIVITY":
        return <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">School Activity</Badge>;
      default:
        return <Badge variant="outline" className="bg-gray-50 text-gray-700">{status.replace("_", " ")}</Badge>;
    }
  };

  const getAttendanceSummary = () => {
    if (!attendanceRecords.length) return { total: 0, present: 0, absent: 0, late: 0, other: 0 };
    
    let present = 0, absent = 0, late = 0, other = 0;
    
    attendanceRecords.forEach(record => {
      if (record.status === "PRESENT") present++;
      else if (record.status === "ABSENT") absent++;
      else if (record.status === "LATE") late++;
      else other++;
    });
    
    return {
      total: attendanceRecords.length,
      present,
      absent,
      late,
      other
    };
  };

  const summary = getAttendanceSummary();

  if (studentsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Clock className="h-8 w-8 text-blue-500 animate-spin" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Students</h3>
            <p className="text-gray-500">Retrieving student information...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/admin/student/attendance">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Attendance
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Add Attendance</h1>
              <p className="text-gray-600 mt-1">
                {classroom?.className} ({classroom?.grade.gradeName})
              </p>
            </div>
          </div>
        </div>

        {/* Date Selection and Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5" />
                Select Date
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5" />
                Attendance Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{summary.total}</div>
                  <div className="text-sm text-gray-600">Total Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{summary.present}</div>
                  <div className="text-sm text-gray-600">Present</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{summary.absent}</div>
                  <div className="text-sm text-gray-600">Absent</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{summary.late}</div>
                  <div className="text-sm text-gray-600">Late</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Students List */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Student Attendance
                </CardTitle>
                <CardDescription>
                  Mark attendance for each student in the classroom
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search students..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Button
                  onClick={handleSaveAttendance}
                  disabled={loading || !attendanceRecords.length}
                  className="bg-blue-600 hover:bg-blue-700"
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
            </div>
          </CardHeader>
          <CardContent>
            {filteredStudents.length > 0 ? (
              <div className="space-y-4">
                {filteredStudents.map((student) => {
                  const record = attendanceRecords.find(r => r.studentId === student.student.id);
                  
                  return (
                    <div
                      key={student.student.id}
                      className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
                        {/* Student Info */}
                        <div className="lg:col-span-1">
                          <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center">
                              <Users className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                {student.student.firstName} {student.student.lastName}
                              </h3>
                              <p className="text-sm text-gray-500">ID: {student.student.studentId}</p>
                            </div>
                          </div>
                        </div>

                        {/* Attendance Status */}
                        <div className="lg:col-span-1">
                          <Label className="text-sm font-medium">Status</Label>
                          <Select
                            value={record?.status || "PRESENT"}
                            onValueChange={(value) => 
                              updateAttendanceRecord(student.student.id, "status", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PRESENT">Present</SelectItem>
                              <SelectItem value="ABSENT">Absent</SelectItem>
                              <SelectItem value="LATE">Late</SelectItem>
                              <SelectItem value="EXCUSED">Excused</SelectItem>
                              <SelectItem value="MEDICAL_LEAVE">Medical Leave</SelectItem>
                              <SelectItem value="AUTHORIZED_ABSENCE">Authorized Absence</SelectItem>
                              <SelectItem value="UNAUTHORIZED_ABSENCE">Unauthorized Absence</SelectItem>
                              <SelectItem value="SCHOOL_ACTIVITY">School Activity</SelectItem>
                              <SelectItem value="SUSPENDED">Suspended</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Time In (for late students) */}
                        <div className="lg:col-span-1">
                          <Label className="text-sm font-medium">Time In</Label>
                          <Input
                            type="time"
                            value={record?.timeIn || ""}
                            onChange={(e) => 
                              updateAttendanceRecord(student.student.id, "timeIn", e.target.value)
                            }
                            disabled={record?.status !== "LATE"}
                            className="w-full"
                          />
                        </div>

                        {/* Reason */}
                        <div className="lg:col-span-1">
                          <Label className="text-sm font-medium">Reason</Label>
                          <Input
                            placeholder="Optional reason..."
                            value={record?.reason || ""}
                            onChange={(e) => 
                              updateAttendanceRecord(student.student.id, "reason", e.target.value)
                            }
                            className="w-full"
                          />
                        </div>
                      </div>

                      {/* Notes */}
                      <div className="mt-4">
                        <Label className="text-sm font-medium">Notes</Label>
                        <Textarea
                          placeholder="Additional notes..."
                          value={record?.notes || ""}
                          onChange={(e) => 
                            updateAttendanceRecord(student.student.id, "notes", e.target.value)
                          }
                          className="mt-1"
                          rows={2}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchQuery ? "No students found" : "No Students Found"}
                </h3>
                <p className="text-gray-600">
                  {searchQuery 
                    ? "Try adjusting your search criteria"
                    : "There are no students assigned to this classroom"
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 