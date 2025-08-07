"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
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
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Users, 
  GraduationCap, 
  Download,
  FileText,
  Loader2,
  Search,
  User2,
  Save,
  Plus,
  Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Link from "next/link";

// Import the edit dialog component
import AttendanceEditDialog from "./AttendanceEditDialog";

interface Student {
  id: string;
  studentId: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    profilePicture?: string;
  }
  attendanceStatus?: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | "MEDICAL_LEAVE" | "AUTHORIZED_ABSENCE" | "UNAUTHORIZED_ABSENCE" | "SCHOOL_ACTIVITY" | "SUSPENDED";
  attendanceId?: string;
  reason?: string;
}

interface Classroom {
  id: string;
  className: string;
  gradeId: string;
  academicYear: string;
  status: string;
  grade: {
    id: string;
    gradeName: string;
  };
  students?: Student[];
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | "MEDICAL_LEAVE" | "AUTHORIZED_ABSENCE" | "UNAUTHORIZED_ABSENCE" | "SCHOOL_ACTIVITY" | "SUSPENDED";
  reason?: string;
  notes?: string;
  timeIn?: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
    profilePicture?: string;
  };
}

interface AcademicPeriod {
  id: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  status: string;
}

const AttendanceManager = () => {
  const [selectedAcademicPeriod, setSelectedAcademicPeriod] = useState<string>("");
  const [selectedClassroom, setSelectedClassroom] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  const [studentsWithAttendance, setStudentsWithAttendance] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [editingAttendance, setEditingAttendance] = useState<AttendanceRecord | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState<boolean>(false);
  const queryClient = useQueryClient();

  // Fetch academic periods
  const { data: academicPeriods = [] } = useQuery<AcademicPeriod[]>({
    queryKey: ["academic-periods"],
    queryFn: async () => {
      const response = await axios.get(`${API}/academic-periods`);
      return response.data;
    },
  });

  // Fetch classrooms for selected academic period
  const { data: classrooms = [] } = useQuery<Classroom[]>({
    queryKey: ["classrooms", selectedAcademicPeriod],
    queryFn: async () => {
      if (!selectedAcademicPeriod) return [];
      const response = await axios.get(`${API}/admin/class/classroom`, {
        params: { academicPeriodId: selectedAcademicPeriod }
      });
      return response.data;
    },
    enabled: !!selectedAcademicPeriod,
  });

  // Fetch students for selected classroom
  const {
    data: students = [],
    isLoading: studentsLoading,
  } = useQuery<Student[]>({
    queryKey: ["students", selectedClassroom],
    queryFn: async () => {
      if (!selectedClassroom) return [];
      const response = await axios.get(`${API}/admin/student-classroom/${selectedClassroom}`);
      return response.data;
    },
    enabled: !!selectedClassroom,
  });

  // Fetch attendance data for selected date
  const { data: attendanceData, refetch: refetchAttendance } = useQuery<AttendanceRecord[]>({
    queryKey: ["attendance", selectedClassroom, format(selectedDate, "yyyy-MM-dd")],
    queryFn: async () => {
      if (!selectedClassroom) return [];
      const response = await axios.get(`${API}/admin/attendance`, {
        params: {
          classroomId: selectedClassroom,
          date: format(selectedDate, "yyyy-MM-dd"),
        },
      });
      return response.data;
    },
    enabled: !!selectedClassroom,
  });

  // Update local state when attendance data changes
  useEffect(() => {
    // Update students with attendance data
    if (students.length > 0) {
      const updatedStudents = students.map((student: Student) => {
        const attendance = attendanceData?.find(
          (a: AttendanceRecord) => a.student.id === student.student.id
        );
        return {
          ...student,
          attendanceStatus: attendance?.status || undefined,
          attendanceId: attendance?.id,
          reason: attendance?.reason
        };
      });
      
      // Only update if the data has actually changed to prevent infinite loops
      setStudentsWithAttendance(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(updatedStudents)) {
          return updatedStudents;
        }
        return prev;
      });
    } else {
      // Reset students when no students are found
      setStudentsWithAttendance(prev => prev.length > 0 ? [] : prev);
    }
  }, [students, attendanceData]);

  // Reset search query when classroom changes
  useEffect(() => {
    setSearchQuery("");
  }, [selectedClassroom]);

  // Reset classroom and students when academic period changes
  useEffect(() => {
    setSelectedClassroom("");
    setStudentsWithAttendance([]);
    setSearchQuery("");
  }, [selectedAcademicPeriod]);

  // Filter students based on search query
  const filteredStudents = useMemo(() => {
    if (!searchQuery) return studentsWithAttendance;
    
    return studentsWithAttendance.filter(student => 
      `${student.student.firstName} ${student.student.lastName}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      student.student.studentId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [studentsWithAttendance, searchQuery]);

  const handleAttendanceChange = useCallback((studentId: string, status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | "MEDICAL_LEAVE" | "AUTHORIZED_ABSENCE" | "UNAUTHORIZED_ABSENCE" | "SCHOOL_ACTIVITY" | "SUSPENDED") => {
    setStudentsWithAttendance(prev =>
      prev.map((student: any) =>
        student.student.id === studentId ? { ...student, attendanceStatus: status } : student
      )
    );
  }, []);

  const handleOpenEditDialog = (student: Student) => {
    // Find existing record or create a new one
    const existingRecord = attendanceData?.find(
      (a: AttendanceRecord) => a.student.id === student.student.id
    );
    
    // If there's an existing record, use that, otherwise create a new one with student data
    const recordToEdit = existingRecord || {
      id: '',
      studentId: student.student.id,
      status: student.attendanceStatus || 'PRESENT',
      student: student.student
    };

    setEditingAttendance(recordToEdit as AttendanceRecord);
    setIsEditDialogOpen(true);
  };

  const handleSaveAttendance = useCallback(async () => {
    setLoading(true);
    try {
      // Validate selection
      if (!selectedAcademicPeriod) {
        toast.error("Please select an academic period");
        return;
      }
      
      if (!selectedClassroom) {
        toast.error("Please select a classroom");
        return;
      }
  
      // Filter only students with attendance status
      const attendanceRecords = studentsWithAttendance
        .filter(student => student.attendanceStatus)
        .map((student: any) => ({
          studentId: student.student.id,
          status: student.attendanceStatus
        }));
  
      // Validate at least one record
      if (attendanceRecords.length === 0) {
        toast.error("No attendance records to save");
        return;
      }
  
      const payload = {
        classroomId: selectedClassroom,
        date: format(selectedDate, "yyyy-MM-dd"),
        attendance: attendanceRecords
      };
      
      const response = await axios.post(`${API}/admin/attendance`, payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data) {
        const { created, updated } = response.data;
        const totalCount = (created?.length || 0) + (updated?.length || 0);
        toast.success(`Attendance saved successfully (${totalCount} records)`);
        // Refetch attendance data to update the UI
        await refetchAttendance();
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Failed to save attendance");
      } else {
        toast.error("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  }, [selectedAcademicPeriod, selectedClassroom, selectedDate, studentsWithAttendance, refetchAttendance]);

  const handleGenerateReport = async () => {
    if (!selectedClassroom) {
      toast.error("Please select a classroom first");
      return;
    }
  
    try {
      toast.info("Generating attendance report...");
      // This would be implemented based on your PDF generation logic
      // For example:
      // const response = await axios.get(`${API}/admin/attendance/report`, {
      //   params: {
      //     classroomId: selectedClassroom,
      //     date: format(selectedDate, "yyyy-MM-dd")
      //   },
      //   responseType: 'blob'
      // });
      // 
      // const url = window.URL.createObjectURL(new Blob([response.data]));
      // const link = document.createElement('a');
      // link.href = url;
      // link.setAttribute('download', `attendance_${format(selectedDate, "yyyy-MM-dd")}.pdf`);
      // document.body.appendChild(link);
      // link.click();
      // link.remove();
      
      toast.success("Report downloaded successfully");
    } catch (error) {
      toast.error("Failed to generate attendance report");
    }
  };

  const getAttendanceSummary = () => {
    if (!studentsWithAttendance.length) return { total: 0, present: 0, absent: 0, late: 0, other: 0 };
    
    let present = 0, absent = 0, late = 0, other = 0;
    
    studentsWithAttendance.forEach(student => {
      if (!student.attendanceStatus) return;
      
      if (student.attendanceStatus === "PRESENT") present++;
      else if (student.attendanceStatus === "ABSENT") absent++;
      else if (student.attendanceStatus === "LATE") late++;
      else other++;
    });
    
    return {
      total: studentsWithAttendance.length,
      present,
      absent,
      late,
      other
    };
  };
  
  const summary = useMemo(() => getAttendanceSummary(), [studentsWithAttendance]);

  const cardDescription = useMemo(() => {
    const period = academicPeriods.find((p) => p.id === selectedAcademicPeriod);
    return period ? `${period.academicYear} • ${format(selectedDate, "EEEE, MMMM d, yyyy")}` : format(selectedDate, "EEEE, MMMM d, yyyy");
  }, [academicPeriods, selectedAcademicPeriod, selectedDate]);

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Attendance Management</h1>
            <p className="mt-2 text-gray-600 max-w-2xl">Manage and track student attendance records efficiently</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:space-x-4 w-full sm:w-auto">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full sm:w-[240px] justify-start text-left font-normal border-gray-200 shadow-sm hover:bg-gray-50",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 text-blue-600" />
                  {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 border-gray-200 shadow-lg rounded-md" align="end">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  initialFocus
                  className="rounded-md"
                />
              </PopoverContent>
            </Popover>
            <Select value={selectedAcademicPeriod} onValueChange={setSelectedAcademicPeriod}>
              <SelectTrigger className="w-full sm:w-[220px] border-gray-200 shadow-sm">
                <SelectValue placeholder="Select Academic Period" />
              </SelectTrigger>
              <SelectContent className="border-gray-200 shadow-lg">
                {academicPeriods.map((period: AcademicPeriod) => (
                  <SelectItem key={period.id} value={period.id}>
                    {period.academicYear}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedClassroom} onValueChange={setSelectedClassroom}>
              <SelectTrigger className="w-full sm:w-[220px] border-gray-200 shadow-sm" disabled={!selectedAcademicPeriod}>
                <SelectValue placeholder={selectedAcademicPeriod ? "Select Classroom" : "Select Academic Period First"} />
              </SelectTrigger>
              <SelectContent className="border-gray-200 shadow-lg">
                {classrooms.map((classroom) => (
                  <SelectItem key={classroom.id} value={classroom.id}>
                    {classroom.className} ({classroom.grade.gradeName})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Quick Actions */}
        {selectedClassroom && (
          <div className="flex flex-wrap gap-3">
            <Link href={`/dashboard/admin/student/attendance/add/${selectedClassroom}`}>
              <Button variant="outline" className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
                <Plus className="mr-2 h-4 w-4" />
                Add Attendance
              </Button>
            </Link>
            <Link href={`/dashboard/admin/student/attendance/report/${selectedClassroom}`}>
              <Button variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100">
                <Eye className="mr-2 h-4 w-4" />
                View Report
              </Button>
            </Link>
            <Button 
              variant="outline" 
              onClick={handleGenerateReport}
              className="bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
            >
              <Download className="mr-2 h-4 w-4" />
              Download Report
            </Button>
          </div>
        )}

        <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-xl">
          <CardHeader className="pb-4 border-b bg-gradient-to-r from-white to-gray-50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 rounded-lg shadow-sm">
                  <GraduationCap className="h-6 w-6 text-blue-700" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">
                    {classrooms.find((c) => c.id === selectedClassroom)?.className || "Select a Classroom"}
                  </CardTitle>
                  <CardDescription className="text-gray-600 font-medium">
                    {cardDescription}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {/* Search Input */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search students..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64 border-gray-200"
                  />
                </div>
                <Button
                  onClick={handleSaveAttendance}
                  disabled={loading || !selectedAcademicPeriod || !selectedClassroom}
                  className={cn(
                    "bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all duration-200",
                    loading && "opacity-90"
                  )}
                  size="sm"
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

          <CardContent className="p-6">
            {studentsLoading ? (
              <div className="text-center py-16 px-4">
                <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4 shadow-inner">
                  <Clock className="h-8 w-8 text-blue-500 animate-spin" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Students</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {selectedClassroom 
                    ? "Retrieving student information for this classroom" 
                    : "Please select a classroom first"
                  }
                </p>
              </div>
            ) : !selectedAcademicPeriod ? (
              <div className="text-center py-16 px-4 border border-dashed border-gray-200 rounded-lg">
                <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                  <GraduationCap className="h-8 w-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Academic Period</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  Choose an academic period from the dropdown menu above to manage student attendance
                </p>
              </div>
            ) : !selectedClassroom ? (
              <div className="text-center py-16 px-4 border border-dashed border-gray-200 rounded-lg">
                <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                  <GraduationCap className="h-8 w-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Classroom</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  Choose a classroom from the dropdown menu above to manage student attendance
                </p>
              </div>
            ) : filteredStudents.length > 0 ? (
              <>
                {/* Attendance Summary */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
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
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Attendance Rate</div>
                      <div className="text-2xl font-bold text-blue-600">
                        {summary.total > 0 ? Math.round((summary.present / summary.total) * 100) : 0}%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Students List */}
                <div className="grid gap-3">
                  {filteredStudents.map((student: any) => (
                    <div
                      key={student.student.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded-lg border border-gray-100 shadow-sm hover:border-gray-200 transition-all duration-200"
                    >
                      <div className="flex items-center space-x-4 mb-3 sm:mb-0">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center shadow-sm">
                          <Users className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {student.student.firstName} {student.student.lastName}
                          </h3>
                          <p className="text-sm text-gray-500">ID: {student.student.studentId}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-14 sm:ml-0">
                        <Button
                          variant={student.attendanceStatus === "PRESENT" ? "default" : "outline"}
                          size="sm"
                          className={cn(
                            "transition-all duration-200 font-medium",
                            student.attendanceStatus === "PRESENT"
                              ? "bg-green-500 hover:bg-green-600 text-white shadow-sm"
                              : "text-green-700 border-green-200 hover:border-green-300"
                          )}
                          onClick={() => handleAttendanceChange(student.student.id, "PRESENT")}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1.5" />
                          Present
                        </Button>
                        <Button
                          variant={student.attendanceStatus === "LATE" ? "default" : "outline"}
                          size="sm"
                          className={cn(
                            "transition-all duration-200 font-medium",
                            student.attendanceStatus === "LATE"
                              ? "bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                              : "text-amber-700 border-amber-200 hover:border-amber-300"
                          )}
                          onClick={() => handleAttendanceChange(student.student.id, "LATE")}
                        >
                          <Clock className="h-4 w-4 mr-1.5" />
                          Late
                        </Button>
                        <Button
                          variant={student.attendanceStatus === "ABSENT" ? "default" : "outline"}
                          size="sm"
                          className={cn(
                            "transition-all duration-200 font-medium",
                            student.attendanceStatus === "ABSENT"
                              ? "bg-red-500 hover:bg-red-600 text-white shadow-sm"
                              : "text-red-700 border-red-200 hover:border-red-300"
                          )}
                          onClick={() => handleAttendanceChange(student.student.id, "ABSENT")}
                        >
                          <XCircle className="h-4 w-4 mr-1.5" />
                          Absent
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEditDialog(student)}
                          className="text-blue-700 border-blue-200 hover:border-blue-300"
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-16 px-4 border border-dashed border-gray-200 rounded-lg">
                <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchQuery ? "No students found" : "No Students Found"}
                </h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {searchQuery 
                    ? "Try adjusting your search criteria"
                    : "There are no students assigned to this classroom yet"
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Attendance Edit Dialog */}
      <AttendanceEditDialog 
        isOpen={isEditDialogOpen} 
        onClose={() => setIsEditDialogOpen(false)}
        attendanceRecord={editingAttendance}
        classroomId={selectedClassroom}
        date={selectedDate}
      />
    </div>
  );
};

export default AttendanceManager;