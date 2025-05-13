"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  GraduationCap,
  Book,
  School,
  Users,
  Loader2,
  Sparkles,
  RefreshCw,
  Save,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface Class {
  id: string;
  name: string;
  grade: string;
}

interface Subject {
  id: string;
  name: string;
  teacher: string;
}

interface TimeSlot {
  day: string;
  startTime: string;
  endTime: string;
  subject: Subject;
  teacher: string;
  classroom: string;
}

interface Timetable {
  classId: string;
  className: string;
  slots: TimeSlot[];
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIME_SLOTS = [
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
];

// Mock data - Replace with API calls
const MOCK_CLASSES: Class[] = [
  { id: "1", name: "Class 10A", grade: "Grade 10" },
  { id: "2", name: "Class 9B", grade: "Grade 9" },
  { id: "3", name: "Class 8C", grade: "Grade 8" },
];

const MOCK_SUBJECTS: Subject[] = [
  { id: "1", name: "Mathematics", teacher: "John Smith" },
  { id: "2", name: "Science", teacher: "Sarah Johnson" },
  { id: "3", name: "English", teacher: "Michael Brown" },
  { id: "4", name: "History", teacher: "Emily Davis" },
];

const TimetableManager = () => {
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [timetable, setTimetable] = useState<Timetable | null>(null);

  const generateTimetable = async () => {
    if (!selectedClass) {
      toast.error("Please select a class first");
      return;
    }

    setIsGenerating(true);
    setProgress(0);

    // Simulate AI generation process
    for (let i = 0; i <= 100; i += 20) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setProgress(i);
    }

    // Mock timetable generation
    const generatedTimetable: Timetable = {
      classId: selectedClass,
      className: MOCK_CLASSES.find((c) => c.id === selectedClass)?.name || "",
      slots: DAYS.flatMap((day) =>
        TIME_SLOTS.map((timeSlot) => {
          const [startTime, endTime] = timeSlot.split(" - ");
          const randomSubject = MOCK_SUBJECTS[Math.floor(Math.random() * MOCK_SUBJECTS.length)];
          return {
            day,
            startTime,
            endTime,
            subject: randomSubject,
            teacher: randomSubject.teacher,
            classroom: `Room ${Math.floor(Math.random() * 20) + 1}`,
          };
        })
      ),
    };

    setTimetable(generatedTimetable);
    setIsGenerating(false);
    toast.success("Timetable generated successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50">
              <Calendar className="text-blue-500" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Timetable Manager</h1>
              <p className="text-gray-500">Generate and manage class timetables</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              className="hover:bg-blue-50"
              onClick={() => window.print()}
            >
              <Download className="mr-2" size={16} />
              Export
            </Button>
            <Button
              variant="outline"
              className="hover:bg-blue-50"
              onClick={() => setTimetable(null)}
            >
              <RefreshCw className="mr-2" size={16} />
              Reset
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Class Selection and Generation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-6"
      >
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="">Choose a class...</option>
              {MOCK_CLASSES.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} - {cls.grade}
                </option>
              ))}
            </select>
          </div>
          <Button
            onClick={generateTimetable}
            disabled={isGenerating || !selectedClass}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 animate-spin" size={16} />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2" size={16} />
                Generate Timetable
              </>
            )}
          </Button>
        </div>

        {isGenerating && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Generating timetable...</span>
              <span className="text-sm font-medium text-blue-600">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}
      </motion.div>

      {/* Timetable Display */}
      {timetable && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center">
              <GraduationCap className="mr-2 text-blue-500" size={20} />
              {timetable.className} Timetable
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  {DAYS.map((day) => (
                    <th
                      key={day}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {TIME_SLOTS.map((timeSlot) => (
                  <tr key={timeSlot} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {timeSlot}
                    </td>
                    {DAYS.map((day) => {
                      const slot = timetable.slots.find(
                        (s) => s.day === day && s.startTime === timeSlot.split(" - ")[0]
                      );
                      return (
                        <td key={`${day}-${timeSlot}`} className="px-6 py-4">
                          {slot ? (
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <Book className="text-blue-500" size={16} />
                                <span className="text-sm font-medium text-gray-900">
                                  {slot.subject.name}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Users className="text-green-500" size={16} />
                                <span className="text-sm text-gray-600">
                                  {slot.teacher}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <School className="text-purple-500" size={16} />
                                <span className="text-sm text-gray-600">
                                  {slot.classroom}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default TimetableManager; 