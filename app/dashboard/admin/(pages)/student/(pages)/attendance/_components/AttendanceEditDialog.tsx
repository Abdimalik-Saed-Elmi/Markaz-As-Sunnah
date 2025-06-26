"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { API } from "@/lib/config";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ClockIcon, Loader2, XCircleIcon } from "lucide-react";

interface AttendanceEditDialogProps {
  isOpen: boolean;
  onClose: () => void;
  attendanceRecord: AttendanceRecord | null;
  classroomId: string;
  date: Date;
}

interface AttendanceRecord {
  id: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | "MEDICAL_LEAVE" | "AUTHORIZED_ABSENCE" | "UNAUTHORIZED_ABSENCE" | "SCHOOL_ACTIVITY" | "SUSPENDED";
  reason?: string;
  notes?: string;
  timeIn?: string;
  studentId: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    studentId: string;
  };
}

const AttendanceEditDialog = ({
  isOpen,
  onClose,
  attendanceRecord,
  classroomId,
  date,
}: AttendanceEditDialogProps) => {
  const [status, setStatus] = useState<string>(attendanceRecord?.status || "PRESENT");
  const [reason, setReason] = useState<string>(attendanceRecord?.reason || "");
  const [notes, setNotes] = useState<string>(attendanceRecord?.notes || "");
  const [timeIn, setTimeIn] = useState<string>(
    attendanceRecord?.timeIn 
      ? new Date(attendanceRecord.timeIn).toISOString().substring(11, 16) 
      : ""
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const queryClient = useQueryClient();

  // Reset form when dialog opens with a new record
  useState(() => {
    if (attendanceRecord) {
      setStatus(attendanceRecord.status);
      setReason(attendanceRecord.reason || "");
      setNotes(attendanceRecord.notes || "");
      setTimeIn(
        attendanceRecord.timeIn 
          ? new Date(attendanceRecord.timeIn).toISOString().substring(11, 16) 
          : ""
      );
    }
  });

  const handleSubmit = async () => {
    if (!attendanceRecord) return;
    
    setIsSubmitting(true);
    try {
      // Prepare the payload
      const payload: any = {
        status,
        reason: reason.trim() || null,
        notes: notes.trim() || null,
      };

      // Only include timeIn for LATE status
      if (status === "LATE" && timeIn) {
        // Combine current date with timeIn
        const dateObj = new Date(date);
        const [hours, minutes] = timeIn.split(":");
        dateObj.setHours(parseInt(hours, 10), parseInt(minutes, 10));
        payload.timeIn = dateObj.toISOString();
      } else {
        payload.timeIn = null;
      }

      // If this is an existing record, update it
      if (attendanceRecord.id) {
        await axios.patch(`${API}/admin/attendance/${attendanceRecord.id}`, payload);
        toast.success("Attendance record updated successfully");
      } else {
        // Create a new record
        await axios.post(`${API}/admin/attendance`, {
          classroomId,
          date: format(date, "yyyy-MM-dd"),
          attendance: [{
            studentId: attendanceRecord.student.id,
            ...payload
          }]
        });
        toast.success("Attendance record created successfully");
      }
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["attendance", classroomId, date] });
      
      // Close the dialog
      onClose();
    } catch (error) {
      console.error("Error updating attendance:", error);
      toast.error("Failed to update attendance record");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
            {attendanceRecord ? (
              <>
                {attendanceRecord.student?.firstName} {attendanceRecord.student?.lastName}
                <span className="text-sm font-normal text-gray-500">
                  (ID: {attendanceRecord.student?.studentId})
                </span>
              </>
            ) : (
              "Loading..."
            )}
          </DialogTitle>
          <div className="text-sm text-gray-500">
            {date ? format(date, "EEEE, MMMM d, yyyy") : ""}
          </div>
        </DialogHeader>

        {attendanceRecord ? (
          <div className="grid gap-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="status" className="font-medium">
                Attendance Status
              </Label>
              <RadioGroup
                value={status}
                onValueChange={setStatus}
                className="grid grid-cols-2 gap-3"
              >
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="PRESENT" id="present" />
                  <Label htmlFor="present" className="cursor-pointer">
                    Present
                  </Label>
                </div>
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="ABSENT" id="absent" />
                  <Label htmlFor="absent" className="cursor-pointer">
                    Absent
                  </Label>
                </div>
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="LATE" id="late" />
                  <Label htmlFor="late" className="cursor-pointer">
                    Late
                  </Label>
                </div>
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="EXCUSED" id="excused" />
                  <Label htmlFor="excused" className="cursor-pointer">
                    Excused
                  </Label>
                </div>
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="MEDICAL_LEAVE" id="medical" />
                  <Label htmlFor="medical" className="cursor-pointer">
                    Medical Leave
                  </Label>
                </div>
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="SCHOOL_ACTIVITY" id="activity" />
                  <Label htmlFor="activity" className="cursor-pointer">
                    School Activity
                  </Label>
                </div>
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="AUTHORIZED_ABSENCE" id="authorized" />
                  <Label htmlFor="authorized" className="cursor-pointer">
                    Authorized
                  </Label>
                </div>
                <div className="flex items-center space-x-2 rounded-lg border p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="UNAUTHORIZED_ABSENCE" id="unauthorized" />
                  <Label htmlFor="unauthorized" className="cursor-pointer">
                    Unauthorized
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {status === "LATE" && (
              <div className="space-y-2">
                <Label htmlFor="timeIn" className="font-medium">
                  Time of Arrival
                </Label>
                <div className="flex items-center">
                  <ClockIcon className="mr-2 h-4 w-4 text-gray-400" />
                  <Input
                    id="timeIn"
                    type="time"
                    value={timeIn}
                    onChange={(e) => setTimeIn(e.target.value)}
                    className="flex-grow"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="reason" className="font-medium">
                Reason
              </Label>
              <Input
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for absence/late arrival"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="font-medium">
                Additional Notes
              </Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any additional comments or observations"
                rows={3}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        )}

        <DialogFooter className="flex gap-2 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-gray-200"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AttendanceEditDialog;
