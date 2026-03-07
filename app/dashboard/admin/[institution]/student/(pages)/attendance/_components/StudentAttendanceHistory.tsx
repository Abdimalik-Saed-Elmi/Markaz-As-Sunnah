"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import axios from "axios";
import { API } from "@/lib/config";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClockIcon,
  FileText,
  Loader2,
  UserIcon,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AttendanceRecord {
  id: string;
  date: string;
  status: string;
  reason?: string;
  notes?: string;
  timeIn?: string;
  classroom: {
    className: string;
    grade: {
      gradeName: string;
    };
  };
  modificationLog?: Array<{
    id: string;
    previousStatus: string;
    newStatus: string;
    reason?: string;
    timestamp: string;
    modifiedBy: {
      email: string;
    };
  }>;
}

interface StudentAttendanceHistoryProps {
  studentId: string;
}

const statusColors = {
  PRESENT: { bg: "bg-green-50", text: "text-green-700", icon: CheckCircle2, iconColor: "text-green-500" },
  ABSENT: { bg: "bg-red-50", text: "text-red-700", icon: AlertCircle, iconColor: "text-red-500" },
  LATE: { bg: "bg-orange-50", text: "text-orange-700", icon: ClockIcon, iconColor: "text-orange-500" },
  EXCUSED: { bg: "bg-blue-50", text: "text-blue-700", icon: FileText, iconColor: "text-blue-500" },
  MEDICAL_LEAVE: { bg: "bg-purple-50", text: "text-purple-700", icon: AlertCircle, iconColor: "text-purple-500" },
  AUTHORIZED_ABSENCE: { bg: "bg-yellow-50", text: "text-yellow-700", icon: FileText, iconColor: "text-yellow-500" },
  UNAUTHORIZED_ABSENCE: { bg: "bg-red-50", text: "text-red-700", icon: AlertCircle, iconColor: "text-red-500" },
  SCHOOL_ACTIVITY: { bg: "bg-indigo-50", text: "text-indigo-700", icon: Calendar, iconColor: "text-indigo-500" },
  SUSPENDED: { bg: "bg-gray-50", text: "text-gray-700", icon: UserIcon, iconColor: "text-gray-500" },
};

const StudentAttendanceHistory = ({ studentId }: StudentAttendanceHistoryProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);

  const { data: attendanceHistory, isLoading } = useQuery({
    queryKey: ["studentAttendance", studentId],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/attendance`, {
        params: { studentId },
      });
      return response.data as AttendanceRecord[];
    },
    enabled: !!studentId,
  });

  if (isLoading) {
    return (
      <div className="w-full flex justify-center p-8">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
          <p className="text-sm text-gray-500">Loading attendance history...</p>
        </div>
      </div>
    );
  }

  if (!attendanceHistory || attendanceHistory.length === 0) {
    return (
      <div className="text-center py-8 px-4 border border-dashed border-gray-200 rounded-lg">
        <UserIcon className="mx-auto h-10 w-10 text-gray-400 mb-2" />
        <h3 className="text-lg font-medium text-gray-900 mb-1">No Attendance Records</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          No attendance records found for this student
        </p>
      </div>
    );
  }

  // Pagination
  const totalPages = Math.ceil(attendanceHistory.length / rowsPerPage);
  const startIdx = (currentPage - 1) * rowsPerPage;
  const endIdx = Math.min(startIdx + rowsPerPage, attendanceHistory.length);
  const currentRecords = attendanceHistory.slice(startIdx, endIdx);

  const toggleRecordExpansion = (recordId: string) => {
    setExpandedRecord(expandedRecord === recordId ? null : recordId);
  };

  const formatStatus = (status: string) => {
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="border border-gray-100 rounded-lg shadow-sm overflow-hidden">
      <ScrollArea className="h-[500px] w-full">
        <Table className="w-full">
          <TableHeader className="sticky top-0 bg-gray-50">
            <TableRow>
              <TableHead className="w-[120px]">Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentRecords.map((record) => {
              const StatusIcon = statusColors[record.status as keyof typeof statusColors]?.icon || UserIcon;
              const statusColor = statusColors[record.status as keyof typeof statusColors] || { bg: "bg-gray-50", text: "text-gray-700" };
              const isExpanded = expandedRecord === record.id;
              
              return (
                <>
                  <TableRow key={record.id} className="border-b">
                    <TableCell className="font-medium">
                      {format(new Date(record.date), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <StatusIcon className={`h-4 w-4 ${statusColor.iconColor}`} />
                        <span className={statusColor.text}>
                          {formatStatus(record.status)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {record.classroom.grade.gradeName} - {record.classroom.className}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {record.reason || "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleRecordExpansion(record.id)}
                      >
                        {isExpanded ? "Hide" : "View"}
                      </Button>
                    </TableCell>
                  </TableRow>
                  {isExpanded && (
                    <TableRow className={`${statusColor.bg} bg-opacity-30`}>
                      <TableCell colSpan={5} className="p-4">
                        <div className="space-y-4">
                          {record.notes && (
                            <div>
                              <h4 className="text-sm font-semibold mb-1">Notes:</h4>
                              <p className="text-sm">{record.notes}</p>
                            </div>
                          )}
                          
                          {record.status === "LATE" && record.timeIn && (
                            <div>
                              <h4 className="text-sm font-semibold mb-1">Time of Arrival:</h4>
                              <p className="text-sm">
                                {format(new Date(record.timeIn), "h:mm a")}
                              </p>
                            </div>
                          )}
                          
                          {record.modificationLog && record.modificationLog.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold mb-2">Modification History:</h4>
                              <div className="space-y-2">
                                {record.modificationLog.map((log) => (
                                  <div key={log.id} className="text-sm bg-white p-2 rounded border">
                                    <div className="flex justify-between">
                                      <span>
                                        Changed from <Badge variant="outline">{formatStatus(log.previousStatus)}</Badge> to{" "}
                                        <Badge variant="outline">{formatStatus(log.newStatus)}</Badge>
                                      </span>
                                      <span className="text-gray-500 text-xs">
                                        {format(new Date(log.timestamp), "MMM dd, h:mm a")}
                                      </span>
                                    </div>
                                    {log.reason && (
                                      <div className="mt-1 text-gray-600">
                                        Reason: {log.reason}
                                      </div>
                                    )}
                                    <div className="mt-1 text-gray-500 text-xs">
                                      Modified by: {log.modifiedBy.email}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              );
            })}
          </TableBody>
        </Table>
      </ScrollArea>
      
      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2 border-t">
          <div className="text-sm text-gray-500">
            Showing {startIdx + 1} to {endIdx} of {attendanceHistory.length} records
          </div>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAttendanceHistory;
