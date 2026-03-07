"use client";

import React, { useState, useEffect, useMemo } from "react";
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
  MessageSquare,
  BrainCircuit,
  LucideGraduationCap,
  ListChecks,
  FileCheck,
  CheckCircle2,
  ListFilter,
  Info,
  Settings,
  PlusCircle,
  Dices,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Filter,
  SquareCheck,
  AlertCircle,
  CheckCircle,
  X,
  Plus,
  Minus,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import axios from "axios";
import { API } from "@/lib/config";
import * as XLSX from 'xlsx';

// OpenRouter API configuration
const OPENROUTER_API_KEY = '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';
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Function to call OpenRouter API with randomization and retry logic
const callOpenRouterAPI = async (messages: any[], temperature: number = 0.8, maxRetries: number = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(OPENROUTER_BASE_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "School Management System",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          "model": "deepseek/deepseek-chat-v3-0324:free",
          "messages": messages,
          "max_tokens": 8000, // Increased significantly to prevent truncation
          "temperature": temperature
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        
        // Check for specific error types and provide user-friendly messages
        if (response.status === 429) {
          if (attempt < maxRetries) {
            console.log(`Rate limit hit, retrying in ${attempt * 2} seconds... (attempt ${attempt}/${maxRetries})`);
            await new Promise(resolve => setTimeout(resolve, attempt * 2000));
            continue;
          }
          throw new Error("🚫 Rate limit exceeded! The AI service is temporarily busy. Please wait a moment and try again, or consider upgrading your OpenRouter plan for higher limits.");
        } else if (response.status === 402) {
          throw new Error("💰 Insufficient credits! Please add more credits to your OpenRouter account or reduce the max_tokens parameter.");
        } else {
          throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorText}`);
        }
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      
      // Check if response seems truncated (ends with incomplete JSON)
      if (content && content.trim().endsWith('"') && !content.trim().endsWith('"}')) {
        console.warn(`Response appears truncated on attempt ${attempt}, retrying...`);
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
      }
      
      return content;
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      console.warn(`API call failed on attempt ${attempt}, retrying...`, error);
      await new Promise(resolve => setTimeout(resolve, attempt * 1000));
    }
  }
};

interface Teacher {
  id: string;
  name: string;
  subjects: string[];
  availability: {
    [key: string]: string[]; // day -> time slots available
  };
  preferences?: {
    preferredDays?: string[];
    preferredTimeSlots?: string[];
    maxHoursPerDay?: number;
    avoidConsecutiveHours?: boolean;
  };
}

interface Subject {
  id: string;
  name: string;
  hoursPerWeek: number;
  requiredClassrooms?: string[];
}

interface Classroom {
  id: string;
  name: string;
  className: string;
  gradeId: string;
  gradeName: string;
  capacity: number;
  subjects: SubjectTeacher[];
}

interface AcademicPeriod {
  id: string;
  term: string;
  academicYear: string;
  isActive: boolean;
}

interface SubjectTeacher {
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  hoursPerWeek: number;
}

interface TimeSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  roomId: string;
  roomName: string;
}

interface Timetable {
  classroomId: string;
  classroomName: string;
  gradeName: string;
  slots: TimeSlot[];
  conflicts?: TimetableConflict[];
}

interface TimetableConflict {
  type: 'teacher' | 'room' | 'subject';
  day: string;
  timeSlot: string;
  description: string;
}

interface AIPrompt {
  type: 'constraint' | 'preference';
  description: string;
}

interface TimeSlotConfig {
  startTime: string;
  endTime: string;
  isBreak: boolean;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// Validate timetable for conflicts before processing
const validateTimetableForConflicts = (timetableData: any, classrooms: Classroom[]): { isValid: boolean; conflicts: string[] } => {
  const conflicts: string[] = [];
  
  try {
    // Check for teacher conflicts across classes
    const teacherAssignments: { [teacher: string]: { [timeSlot: string]: string[] } } = {};
    
    for (const [className, classData] of Object.entries(timetableData)) {
      if (typeof classData === 'object' && classData !== null) {
        for (const [day, dayData] of Object.entries(classData as any)) {
          if (typeof dayData === 'object' && dayData !== null) {
            for (const [timeSlot, slotData] of Object.entries(dayData as any)) {
              if (typeof slotData === 'object' && slotData !== null && 'Teacher' in slotData && slotData.Teacher !== null) {
                const teacher = slotData.Teacher as string;
                const key = `${day}-${timeSlot}`;
                
                if (!teacherAssignments[teacher]) {
                  teacherAssignments[teacher] = {};
                }
                if (!teacherAssignments[teacher][key]) {
                  teacherAssignments[teacher][key] = [];
                }
                teacherAssignments[teacher][key].push(className as string);
                
                // Check for teacher conflicts
                if (teacherAssignments[teacher][key].length > 1) {
                  conflicts.push(`GLOBAL CONFLICT: Teacher ${teacher} scheduled in multiple classes at ${timeSlot} on ${day}`);
                }
              }
            }
          }
        }
      }
    }
    
    // Check for subject repetition within each class
    for (const [className, classData] of Object.entries(timetableData)) {
      if (typeof classData === 'object' && classData !== null) {
        const subjectCounts: { [day: string]: { [subject: string]: number } } = {};
        
        for (const [day, dayData] of Object.entries(classData as any)) {
          if (typeof dayData === 'object' && dayData !== null) {
            if (!subjectCounts[day]) {
              subjectCounts[day] = {};
            }
            
            for (const [timeSlot, slotData] of Object.entries(dayData as any)) {
              if (typeof slotData === 'object' && slotData !== null && 'Subject' in slotData && slotData.Subject !== 'BREAK') {
                const subject = slotData.Subject as string;
                subjectCounts[day][subject] = (subjectCounts[day][subject] || 0) + 1;
                
                if (subjectCounts[day][subject] > 1) {
                  conflicts.push(`SUBJECT REPETITION: ${subject} repeated in ${className} on ${day}`);
                }
              }
            }
          }
        }
      }
    }
    
    return { isValid: conflicts.length === 0, conflicts };
  } catch (error) {
    return { isValid: false, conflicts: [`Validation error: ${error}`] };
  }
};

// Robust JSON parsing function for AI responses
const parseAIResponseJSON = (aiResponse: string): any => {
  try {
    // First, try to find JSON in the response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in AI response");
    }

    let jsonString = jsonMatch[0];
    
    // Check if JSON appears to be truncated
    const openBraces = (jsonString.match(/\{/g) || []).length;
    const closeBraces = (jsonString.match(/\}/g) || []).length;
    const openBrackets = (jsonString.match(/\[/g) || []).length;
    const closeBrackets = (jsonString.match(/\]/g) || []).length;
    
    if (openBraces > closeBraces || openBrackets > closeBrackets) {
      console.warn("JSON appears to be truncated, attempting to complete it...");
      
      // Try to complete truncated JSON by adding missing closing braces/brackets
      let missingBraces = openBraces - closeBraces;
      let missingBrackets = openBrackets - closeBrackets;
      
      // Add missing closing brackets first, then braces
      for (let i = 0; i < missingBrackets; i++) {
        jsonString += ']';
      }
      for (let i = 0; i < missingBraces; i++) {
        jsonString += '}';
      }
    }
    
    // Clean up common AI response issues
    jsonString = jsonString
      // Remove any trailing commas before closing braces/brackets
      .replace(/,(\s*[}\]])/g, '$1')
      // Fix common quote issues - be more careful with quotes
      .replace(/['"]/g, '"')
      // Remove any non-printable characters
      .replace(/[\x00-\x1F\x7F]/g, '')
      // Fix common AI formatting issues
      .replace(/\n/g, ' ')
      .replace(/\r/g, ' ')
      .replace(/\t/g, ' ')
      // Remove multiple spaces
      .replace(/\s+/g, ' ')
      .trim();

    // Try to parse the cleaned JSON
    try {
      return JSON.parse(jsonString);
    } catch (parseError) {
      console.warn("Initial JSON parse failed, attempting to fix common issues:", parseError);
      
      // Try to fix common AI response issues
      let fixedJson = jsonString;
      
      // Fix missing quotes around property names
      fixedJson = fixedJson.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');
      
      // Fix missing quotes around string values (but be careful not to over-fix)
      fixedJson = fixedJson.replace(/:\s*([a-zA-Z][a-zA-Z\s]*[a-zA-Z])\s*([,}])/g, ':"$1"$2');
      
      // Fix null values that might be quoted
      fixedJson = fixedJson.replace(/:\s*"null"\s*([,}])/g, ':null$1');
      fixedJson = fixedJson.replace(/:\s*null\s*([,}])/g, ':null$1');
      
      // Remove any remaining trailing commas
      fixedJson = fixedJson.replace(/,(\s*[}\]])/g, '$1');
      
      // Try to fix incomplete time slots (common truncation issue)
      fixedJson = fixedJson.replace(/"(\d{2}:\d{2}\s*-\s*\d{2}:\d{0,1})"([^"]*)$/, '"$1:00"$2');
      
      try {
        return JSON.parse(fixedJson);
      } catch (secondError) {
        console.error("Failed to parse JSON even after fixes:", secondError);
        console.error("Original response:", aiResponse);
        console.error("Cleaned JSON:", jsonString);
        console.error("Fixed JSON:", fixedJson);
        
        // Try one more aggressive fix for common truncation patterns
        try {
          // If the JSON ends with an incomplete time slot, try to complete it
          const timeSlotMatch = fixedJson.match(/"(\d{2}:\d{2}\s*-\s*\d{2}):"([^"]*)$/);
          if (timeSlotMatch) {
            const completedJson = fixedJson.replace(/"(\d{2}:\d{2}\s*-\s*\d{2}):"([^"]*)$/, '"$1:00":$2');
            return JSON.parse(completedJson);
          }
        } catch (finalError) {
          console.error("Final attempt to fix JSON failed:", finalError);
        }
        
        const errorMessage = secondError instanceof Error ? secondError.message : 'Unknown parsing error';
        throw new Error(`Failed to parse AI response JSON: ${errorMessage}. Response may be truncated.`);
      }
    }
  } catch (error) {
    console.error("Error in parseAIResponseJSON:", error);
    throw error;
  }
};

const TimetableManager = () => {
  const [selectedAcademicPeriod, setSelectedAcademicPeriod] = useState<string>("");
  const [academicPeriods, setAcademicPeriods] = useState<AcademicPeriod[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [multipleMode, setMultipleMode] = useState<boolean>(false);
  const [useAI, setUseAI] = useState<boolean>(true); // Default to AI enabled
  const [aiAvailable, setAiAvailable] = useState<boolean>(true); // AI is now available
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [timetable, setTimetable] = useState<Timetable | null>(null);
  const [timetables, setTimetables] = useState<Record<string, Timetable>>({});
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [selectedClassData, setSelectedClassData] = useState<Classroom | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [selectAllClassrooms, setSelectAllClassrooms] = useState(false);
  const [selectedTab, setSelectedTab] = useState<"single" | "multiple">("single");
  const [showAIConfig, setShowAIConfig] = useState(false);
  const [expandedClassroomId, setExpandedClassroomId] = useState<string | null>(null);
  const [generatedTimetablePreview, setGeneratedTimetablePreview] = useState<string | null>(null);
  
  // Time slot configuration
  const [timeSlotConfig, setTimeSlotConfig] = useState<TimeSlotConfig[]>([
    { startTime: "08:00", endTime: "09:00", isBreak: false },
    { startTime: "09:00", endTime: "10:00", isBreak: false },
    { startTime: "10:00", endTime: "11:00", isBreak: false },
    { startTime: "11:00", endTime: "12:00", isBreak: false },
    { startTime: "12:00", endTime: "12:40", isBreak: true },
  ]);

  // Timetable generation options
  const [generationOptions, setGenerationOptions] = useState({
    avoidTeacherConflicts: true,
    distributeSubjectsEvenly: true,
    avoidHeavySubjectsConsecutively: true,
    preferMorningForDifficultSubjects: true
  });

  // View options
  const [expandedClassroom, setExpandedClassroom] = useState<string | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // Generate time slots from configuration
  const TIME_SLOTS = useMemo(() => {
    return timeSlotConfig.map(slot => `${slot.startTime} - ${slot.endTime}`);
  }, [timeSlotConfig]);

  // Parse AI response and convert to timetable format
  const parseSingleClassAIResponse = (aiResponse: string, classroom: Classroom): Timetable => {
    try {
      const jsonData = parseAIResponseJSON(aiResponse);
  
      const slots: TimeSlot[] = [];
      const conflicts: TimetableConflict[] = [];
      let slotId = 0;
  
      for (const day of DAYS) {
        if (!jsonData[day]) continue;
  
        const teacherSchedule: Record<string, string[]> = {};
        const subjectSchedule: Record<string, string[]> = {};
  
        for (const [timeRange, details] of Object.entries(jsonData[day])) {
          const [startTime, endTime] = timeRange.split(" - ");
          const detailsObj = details as { Subject?: string; Teacher?: string };
          const subjectName = detailsObj?.Subject || "Unknown";
          const teacherName = detailsObj?.Teacher || "";
  
          // Handle Break
          if (subjectName.toUpperCase() === "BREAK") {
            slots.push({
              id: `slot-${slotId++}`,
              day,
              startTime,
              endTime,
              subjectId: '',
              subjectName: 'Break',
              teacherId: '',
              teacherName: '',
              roomId: classroom.id,
              roomName: classroom.className
            });
            continue;
          }
  
          // Check teacher conflicts (same teacher multiple times in same day)
          if (!teacherSchedule[teacherName]) teacherSchedule[teacherName] = [];
          teacherSchedule[teacherName].push(timeRange);
  
          if (teacherSchedule[teacherName].length > 1) {
            conflicts.push({
              type: 'teacher',
              day,
              timeSlot: timeRange,
              description: `Teacher ${teacherName} scheduled multiple times on ${day}: ${teacherSchedule[teacherName].join(', ')}`
            });
          }
  
          // Check subject repetition (same subject multiple times in same day)
          if (!subjectSchedule[subjectName]) subjectSchedule[subjectName] = [];
          subjectSchedule[subjectName].push(timeRange);
  
          if (subjectSchedule[subjectName].length > 1) {
            conflicts.push({
              type: 'subject',
              day,
              timeSlot: timeRange,
              description: `Subject ${subjectName} repeated on ${day}: ${subjectSchedule[subjectName].join(', ')}`
            });
          }
  
          const subject = classroom.subjects.find(s =>
            s.subjectName.toLowerCase() === subjectName.toLowerCase()
          );
  
          slots.push({
            id: `slot-${slotId++}`,
            day,
            startTime,
            endTime,
            subjectId: subject?.subjectId || '',
            subjectName: subjectName,
            teacherId: subject?.teacherId || '',
            teacherName: teacherName,
            roomId: classroom.id,
            roomName: classroom.className
          });
        }
      }
  
      return {
        classroomId: classroom.id,
        classroomName: classroom.className,
        gradeName: classroom.gradeName,
        slots,
        conflicts
      };
  
    } catch (error) {
      console.error("Error parsing single class AI response:", error);
      throw error;
    }
  };
  

  const parseMultiClassAIResponse = (aiResponse: string, classrooms: Classroom[]): Record<string, Timetable> => {
    try {
      const jsonData = parseAIResponseJSON(aiResponse);
      const timetables: Record<string, Timetable> = {};
  
      // Global tracking for cross-class conflicts
      const globalTeacherSchedule: Record<string, Record<string, string[]>> = {};
      const globalSubjectSchedule: Record<string, Record<string, string[]>> = {};
  
      for (const classroom of classrooms) {
        const classKey = Object.keys(jsonData).find(k =>
          k.toLowerCase() === classroom.className.toLowerCase()
        );
  
        if (!classKey) continue;
        const classSchedule = jsonData[classKey];
  
        const slots: TimeSlot[] = [];
        const conflicts: TimetableConflict[] = [];
        let slotId = 0;
  
        // Local tracking for within-class conflicts
        const localTeacherSchedule: Record<string, string[]> = {};
        const localSubjectSchedule: Record<string, string[]> = {};
  
        for (const day of DAYS) {
          if (!classSchedule[day]) continue;
  
          for (const [timeRange, details] of Object.entries(classSchedule[day])) {
            const [startTime, endTime] = timeRange.split(" - ");
            const detailsObj = details as { Subject?: string; Teacher?: string };
            const subjectName = detailsObj?.Subject || "Unknown";
            const teacherName = detailsObj?.Teacher || "";
  
            // Handle Break
            if (subjectName.toUpperCase() === "BREAK") {
              slots.push({
                id: `slot-${slotId++}`,
                day,
                startTime,
                endTime,
                subjectId: '',
                subjectName: 'Break',
                teacherId: '',
                teacherName: '',
                roomId: classroom.id,
                roomName: classroom.className
              });
              continue;
            }
  
            // Check global teacher conflicts (across all classes)
            if (!globalTeacherSchedule[teacherName]) {
              globalTeacherSchedule[teacherName] = {};
            }
            if (!globalTeacherSchedule[teacherName][day]) {
              globalTeacherSchedule[teacherName][day] = [];
            }
  
            if (globalTeacherSchedule[teacherName][day].includes(timeRange)) {
              conflicts.push({
                type: 'teacher',
                day,
                timeSlot: timeRange,
                description: `GLOBAL CONFLICT: Teacher ${teacherName} scheduled in multiple classes at ${timeRange} on ${day}`
              });
            } else {
              globalTeacherSchedule[teacherName][day].push(timeRange);
            }
  
            // Check local teacher conflicts (within same class)
            if (!localTeacherSchedule[teacherName]) localTeacherSchedule[teacherName] = [];
            localTeacherSchedule[teacherName].push(timeRange);
  
            if (localTeacherSchedule[teacherName].length > 1) {
              conflicts.push({
                type: 'teacher',
                day,
                timeSlot: timeRange,
                description: `LOCAL CONFLICT: Teacher ${teacherName} scheduled multiple times in ${classroom.className} on ${day}: ${localTeacherSchedule[teacherName].join(', ')}`
              });
            }
  
            // Check local subject repetition (within same class)
            if (!localSubjectSchedule[subjectName]) localSubjectSchedule[subjectName] = [];
            localSubjectSchedule[subjectName].push(timeRange);
  
            if (localSubjectSchedule[subjectName].length > 1) {
              conflicts.push({
                type: 'subject',
                day,
                timeSlot: timeRange,
                description: `SUBJECT REPETITION: ${subjectName} repeated in ${classroom.className} on ${day}: ${localSubjectSchedule[subjectName].join(', ')}`
              });
            }
  
            const subject = classroom.subjects.find(s =>
              s.subjectName.toLowerCase() === subjectName.toLowerCase()
            );
  
            slots.push({
              id: `slot-${slotId++}`,
              day,
              startTime,
              endTime,
              subjectId: subject?.subjectId || '',
              subjectName: subjectName,
              teacherId: subject?.teacherId || '',
              teacherName: teacherName,
              roomId: classroom.id,
              roomName: classroom.className
            });
          }
        }
  
        timetables[classroom.id] = {
          classroomId: classroom.id,
          classroomName: classroom.className,
          gradeName: classroom.gradeName,
          slots,
          conflicts
        };
      }
  
      return timetables;
  
    } catch (error) {
      console.error("Error parsing multi-class AI response:", error);
      throw error;
    }
  };

  // Function to detect and summarize conflicts
  const detectConflicts = (timetables: Record<string, Timetable>): {
    totalConflicts: number;
    teacherConflicts: number;
    subjectConflicts: number;
    conflictSummary: string[];
  } => {
    const conflicts = Object.values(timetables).flatMap(t => t.conflicts || []);
    const teacherConflicts = conflicts.filter(c => c.type === 'teacher').length;
    const subjectConflicts = conflicts.filter(c => c.type === 'subject').length;
    
    const conflictSummary = conflicts.map(c => `${c.type.toUpperCase()}: ${c.description}`);
    
    return {
      totalConflicts: conflicts.length,
      teacherConflicts,
      subjectConflicts,
      conflictSummary
    };
  };

  const resolveTimetableConflicts = async (
    currentTimetable: Record<string, Timetable>,
    classrooms: Classroom[],
    teachers: Teacher[]
  ) => {
    try {
      setIsGenerating(true);
      setProgress(0);

      const timeSlotDetails = timeSlotConfig.map(slot =>
        `${slot.startTime} - ${slot.endTime}${slot.isBreak ? ' (BREAK)' : ''}`
      ).join('\n');

      const teacherPreferences = teachers.length > 0
        ? teachers.map(t => `${t.name}: ${t.preferences ? JSON.stringify(t.preferences) : "No preferences"}`).join('\n')
        : "None";

      const aiSystemPrompt = `
You are a conflict resolver. Fix teacher conflicts in the timetable.

STRICT RULES:
1. KEEP STRUCTURE: Don't change time slots or classes
2. USE EXISTING DATA: Only use subjects/teachers from the timetable
3. FIX TEACHER CONFLICTS: No teacher can teach multiple classes at once
4. KEEP BREAKS: { "Subject": "BREAK", "Teacher": null }
5. NO SUBJECT REPETITION: Each subject once per day per class

CURRENT TIMETABLE: ${JSON.stringify(currentTimetable, null, 2)}

TIME SLOTS: ${timeSlotDetails}

TEACHER PREFERENCES: ${teacherPreferences}

BREAK FORMAT: { "Subject": "BREAK", "Teacher": null }

OUTPUT: Valid JSON only. No text outside JSON.

EXAMPLE STRUCTURE:
{
  "Form 1 A": {
    "Monday": {
      "08:00 - 08:40": { "Subject": "Math", "Teacher": "Ahmed Mohamed" },
      "08:40 - 09:20": { "Subject": "Physics", "Teacher": "Fadumo Hassan" }
    }
  },
  "Form 1 B": {
    "Monday": {
      "08:00 - 08:40": { "Subject": "Physics", "Teacher": "Fadumo Hassan" },
      "08:40 - 09:20": { "Subject": "Math", "Teacher": "Ahmed Mohamed" }
    }
  }
}

CRITICAL: Swap teachers between classes to resolve conflicts. Don't change subjects or time slots.
`;

      const aiResponse = await callOpenRouterAPI([
        { role: 'system', content: aiSystemPrompt },
        { role: 'user', content: `Resolve conflicts and adjust timetable based on teacher preferences.` }
      ], 0.9);

      setProgress(60);

      const fixedTimetables = parseMultiClassAIResponse(aiResponse || "", classrooms);

      setProgress(90);
      setTimetables(fixedTimetables);

      // Check if conflicts were actually resolved
      const conflictCheck = detectConflicts(fixedTimetables);
      if (conflictCheck.totalConflicts === 0) {
        toast.success("✅ All conflicts successfully resolved!");
      } else {
        toast.warning(`⚠️ ${conflictCheck.totalConflicts} conflicts remain. Consider regenerating the timetable.`);
      }

    } catch (error) {
      console.error("Error resolving timetable conflicts:", error);
      toast.error("Failed to resolve conflicts. Please try again.");
    } finally {
      setProgress(100);
      setIsGenerating(false);
      setGeneratedTimetablePreview(null);
    }
  };
  
  
  
  // Generate timetable for a single classroom using AI
  const generateSingleTimetable = async () => {
    if (!selectedClass || !selectedClassData) {
      toast.error("Please select a class first");
      return;
    }
  
    if (!selectedAcademicPeriod) {
      toast.error("Please select an academic period first");
      return;
    }
  
    if (selectedClassData.subjects.length === 0) {
      toast.error("Selected class has no subjects assigned");
      return;
    }
  
    setIsGenerating(true);
    setProgress(0);
    setTimetable(null);
  
    try {
      const selectedPeriod = academicPeriods.find(p => p.id === selectedAcademicPeriod);
  
      const timeSlotDetails = timeSlotConfig.map(slot =>
        `${slot.startTime} - ${slot.endTime}${slot.isBreak ? ' (BREAK)' : ''}`
      ).join('\n');
  
      const subjectsAndTeachers = selectedClassData.subjects.map(subject =>
        `${subject.subjectName} (Teacher: ${subject.teacherName}, Hours per week: ${subject.hoursPerWeek})`
      ).join('\n');
  
      const aiSystemPrompt = `
You are a timetable generator. Create a weekly timetable for ${selectedClassData.className}.

STRICT RULES (VIOLATION = FAILURE):
1. NO SUBJECT REPETITION: Each subject appears only ONCE per day
2. FILL ALL SLOTS: Every time slot must have a subject or break
3. EVEN DISTRIBUTION: Spread subjects evenly across the week
4. RESPECT TEACHER AVAILABILITY: Don't double-book teachers
5. NO DUPLICATE ASSIGNMENTS: Never assign the same subject twice in the same day

TIME SLOTS: ${timeSlotDetails}

SUBJECTS: ${subjectsAndTeachers}

BREAK FORMAT: { "Subject": "BREAK", "Teacher": null }

OUTPUT: Valid JSON only. No text outside JSON.

EXAMPLE STRUCTURE:
{
  "Monday": {
    "08:00 - 08:40": { "Subject": "Math", "Teacher": "Ahmed Mohamed" },
    "08:40 - 09:20": { "Subject": "Physics", "Teacher": "Fadumo Hassan" }
  },
  "Tuesday": {
    "08:00 - 08:40": { "Subject": "Biology", "Teacher": "Omar Abdi" },
    "08:40 - 09:20": { "Subject": "Chemistry", "Teacher": "Amina Ibrahim" }
  }
}

CRITICAL: Each subject can only appear once per day in this class.
`;
  
      setProgress(20);
  
      let aiResponse;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          aiResponse = await callOpenRouterAPI([
            { role: 'system', content: aiSystemPrompt },
            { role: 'user', content: `Generate the timetable for ${selectedClassData.className}. Ensure the JSON response is complete.` }
          ], 0.9);
          
          // Check if response seems complete
          if (aiResponse && aiResponse.trim().endsWith('}')) {
            break; // Response looks complete
          } else {
            console.warn(`Response appears incomplete on attempt ${retryCount + 1}, retrying...`);
            retryCount++;
            if (retryCount < maxRetries) {
              await new Promise(resolve => setTimeout(resolve, 2000));
            }
          }
        } catch (error) {
          console.error(`AI call failed on attempt ${retryCount + 1}:`, error);
          retryCount++;
          if (retryCount < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          } else {
            throw error;
          }
        }
      }
  
      setProgress(60);
  
      const generatedTimetable = parseSingleClassAIResponse(aiResponse || "", selectedClassData);
  
      setProgress(90);
      setTimetable(generatedTimetable);
  
      setTimetables(prev => ({
        ...prev,
        [selectedClass]: generatedTimetable
      }));
  
      toast.success(`AI-generated timetable created successfully for ${selectedClassData.className}!`);
  
    } catch (error) {
      console.error("Error generating timetable:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage.includes("truncated") || errorMessage.includes("incomplete")) {
        toast.error("AI response was incomplete. Please try again with fewer subjects or shorter time slots.");
      } else {
        toast.error("Failed to generate timetable. Please try again.");
      }
    } finally {
      setProgress(100);
      setIsGenerating(false);
      setGeneratedTimetablePreview(null);
    }
  };
  
  

  // Generate timetables for multiple classrooms using AI
  const generateMultipleTimetables = async () => {
    if (selectedClasses.length === 0) {
      toast.error("Please select at least one classroom");
      return;
    }
  
    if (!selectedAcademicPeriod) {
      toast.error("Please select an academic period first");
      return;
    }
  
    const classroomsWithoutSubjects = selectedClasses
      .map(id => classrooms.find(c => c.id === id))
      .filter(c => c && c.subjects.length === 0)
      .map(c => c!.className);
  
    if (classroomsWithoutSubjects.length > 0) {
      toast.error(`The following classrooms have no subjects assigned: ${classroomsWithoutSubjects.join(', ')}`);
      return;
    }
  
    setIsGenerating(true);
    setProgress(0);
    setTimetables({});
  
    try {
      const selectedPeriod = academicPeriods.find(p => p.id === selectedAcademicPeriod);
  
      // Collect class + subject info
      const classesWithSubjects = selectedClasses.map(classId => {
        const classroom = classrooms.find(c => c.id === classId);
        return {
          name: classroom?.className,
          subjects: classroom?.subjects.map(s => `${s.subjectName} (Teacher: ${s.teacherName}, Hours: ${s.hoursPerWeek})`) || []
        };
      });
  
      const timeSlotDetails = timeSlotConfig.map(slot =>
        `${slot.startTime} - ${slot.endTime}${slot.isBreak ? ' (BREAK)' : ''}`
      ).join('\n');
  
      const aiSystemPrompt = `
You are a timetable generator. Create timetables for ${selectedClasses.length} classes.

STRICT RULES (VIOLATION = FAILURE):
1. NO TEACHER DOUBLE-BOOKING: Each teacher can only teach ONE class at a time
2. NO SUBJECT REPETITION: Each subject appears only ONCE per day per class
3. FILL ALL SLOTS: Every time slot must have a subject or break
4. EVEN DISTRIBUTION: Spread subjects evenly across the week
5. NO DUPLICATE ASSIGNMENTS: Never assign the same teacher or subject twice in the same day for the same class

TIME SLOTS: ${timeSlotDetails}

CLASSES: ${JSON.stringify(classesWithSubjects, null, 2)}

BREAK FORMAT: { "Subject": "BREAK", "Teacher": null }

OUTPUT: Valid JSON only. No text outside JSON.

EXAMPLE STRUCTURE (NO CONFLICTS):
{
  "Form 1 A": {
    "Monday": {
      "08:00 - 08:40": { "Subject": "Math", "Teacher": "Ahmed Mohamed" },
      "08:40 - 09:20": { "Subject": "Physics", "Teacher": "Fadumo Hassan" }
    }
  },
  "Form 1 B": {
    "Monday": {
      "08:00 - 08:40": { "Subject": "Biology", "Teacher": "Omar Abdi" },
      "08:40 - 09:20": { "Subject": "Chemistry", "Teacher": "Amina Ibrahim" }
    }
  }
}

CRITICAL RULES:
1. Each teacher can only teach ONE class at a time
2. Each subject can only appear ONCE per day per class
3. Check teacher availability before each assignment
4. If a teacher is busy, assign a different teacher for that subject
`;
  
      setProgress(20);
  
      let aiResponse;
      let retryCount = 0;
      const maxRetries = 5; // Increased retries for conflict-free generation
      let bestTimetables: Record<string, Timetable> | null = null;
      let bestConflictCount = Infinity;
      
      while (retryCount < maxRetries) {
        try {
          aiResponse = await callOpenRouterAPI([
            { role: 'system', content: aiSystemPrompt },
            { role: 'user', content: `Generate timetables for all selected classes without conflicts. Ensure the JSON response is complete.` }
          ], 0.9);
          
          // Check if response seems complete
          if (aiResponse && aiResponse.trim().endsWith('}')) {
            // Parse and validate the response
            const generatedTimetables = parseMultiClassAIResponse(aiResponse || "", classrooms.filter(c => selectedClasses.includes(c.id)));
            const validation = validateTimetableForConflicts(generatedTimetables, classrooms.filter(c => selectedClasses.includes(c.id)));
            
            // Keep the best result (fewest conflicts)
            if (validation.conflicts.length < bestConflictCount) {
              bestTimetables = generatedTimetables;
              bestConflictCount = validation.conflicts.length;
            }
            
            // If we get a perfect result, stop retrying
            if (validation.isValid) {
              console.log(`Perfect timetable generated on attempt ${retryCount + 1}`);
              break;
            }
            
            console.log(`Attempt ${retryCount + 1}: ${validation.conflicts.length} conflicts found`);
          } else {
            console.warn(`Response appears incomplete on attempt ${retryCount + 1}, retrying...`);
          }
          
          retryCount++;
          if (retryCount < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        } catch (error) {
          console.error(`AI call failed on attempt ${retryCount + 1}:`, error);
          retryCount++;
          if (retryCount < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          } else {
            throw error;
          }
        }
      }
      
      // Use the best result we found
      if (bestTimetables) {
        aiResponse = JSON.stringify(bestTimetables);
      }
  
            setProgress(60);

      // Use the best result we found from retries
      const generatedTimetables = bestTimetables || parseMultiClassAIResponse(aiResponse || "", classrooms.filter(c => selectedClasses.includes(c.id)));

      // Final validation
      const validation = validateTimetableForConflicts(generatedTimetables, classrooms.filter(c => selectedClasses.includes(c.id)));
      
      if (!validation.isValid) {
        console.warn("Generated timetables have conflicts:", validation.conflicts);
        toast.warning(`Generated timetables have ${validation.conflicts.length} conflicts. Use "Resolve Conflicts" to fix them.`);
      }

      setProgress(90);
      setTimetables(generatedTimetables);

      if (validation.isValid) {
        toast.success(`Generated timetables for ${selectedClasses.length} classrooms successfully!`);
      } else {
        toast.success(`Generated timetables for ${selectedClasses.length} classrooms, but conflicts detected. Use "Resolve Conflicts" to fix.`);
      }
  
    } catch (error) {
      console.error("Error generating multiple timetables:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage.includes("truncated") || errorMessage.includes("incomplete")) {
        toast.error("AI response was incomplete. Please try again with fewer classes or shorter time slots.");
      } else {
        toast.error("Failed to generate timetables. Please try again.");
      }
    } finally {
      setProgress(100);
      setIsGenerating(false);
      setGeneratedTimetablePreview(null);
    }
  };
  
  

  // Main function to generate timetables based on selected tab
  const generateTimetable = () => {
    // This function is not directly called now - we handle the logic in the button onClick
    // to provide better error messaging before calling the specific generation function

    if (selectedTab === "single") {
      generateSingleTimetable();
    } else {
      generateMultipleTimetables();
    }
  };

  // Check if AI is available
  useEffect(() => {
    const checkAIAvailability = async () => {
      try {
        // AI is available with OpenRouter API
        setAiAvailable(true);
        setUseAI(true);

        // Set a default professional prompt
        setAiPrompt("Schedule core subjects (Math, Science, English) in morning slots (8:00-10:00), distribute subjects evenly across the week, and ensure no teacher conflicts. Place PE and lighter subjects in later time slots.");
      } catch (error) {
        console.error("Error checking AI availability:", error);
        setAiAvailable(false);
        setUseAI(false);
      }
    };

    checkAIAvailability();
  }, []);

  // Fetch academic periods and classrooms data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch academic periods
        const { data: periodsData } = await axios.get(`${API}/admin/academic/period`);
        setAcademicPeriods(periodsData);

        // Set default academic period if available
        if (periodsData.length > 0) {
          const activePeriod = periodsData.find((period: AcademicPeriod) => period.isActive);
          if (activePeriod) {
            setSelectedAcademicPeriod(activePeriod.id);
          }
        }

        // Fetch teachers with detailed information
        try {
          const { data: teachersData } = await axios.get(`${API}/admin/teacher`);
          setTeachers(teachersData);
        } catch (error) {
          console.error("Error fetching teachers:", error);
          setTeachers([]);
        }

        // Fetch classrooms
        const { data } = await axios.get(`${API}/admin/class/classroom`);

        // Fetch additional classroom data with subjects and teachers
        const classroomsWithDetails = await Promise.all(
          data.map(async (classroom: any) => {
            try {
              // Fetch subjects and teachers assigned to this classroom
              const { data: classroomSubjects } = await axios.get(
                `${API}/admin/class/classroom/${classroom.id}/subjects`
              );

              return {
                ...classroom,
                subjects: classroomSubjects || []
              };
            } catch (error) {
              console.error(`Error fetching details for classroom ${classroom.id}:`, error);
              return {
                ...classroom,
                subjects: []
              };
            }
          })
        );

        setClassrooms(classroomsWithDetails);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Update selected classroom data when selection changes
  useEffect(() => {
    if (selectedClass) {
      const classroom = classrooms.find(c => c.id === selectedClass);
      setSelectedClassData(classroom || null);
      setTimetable(null); // Reset timetable when class selection changes
    } else {
      setSelectedClassData(null);
    }
  }, [selectedClass, classrooms]);

  // Handle tab change effects
  useEffect(() => {
    // Reset state when changing tabs
    if (selectedTab === "single") {
      // Clear multiple selection when switching to single mode
      setSelectedClasses([]);
      setSelectAllClassrooms(false);
    } else {
      // Clear single selection when switching to multiple mode
      setSelectedClass("");
      setSelectedClassData(null);
    }

    // Reset generated timetables
    setTimetable(null);
    setTimetables({});
  }, [selectedTab]);

  // Handle "Select All" checkbox for multiple selection
  useEffect(() => {
    if (selectAllClassrooms) {
      // Only select classrooms that have subjects
      setSelectedClasses(classrooms.filter(c => c.subjects.length > 0).map(c => c.id));
    }
  }, [selectAllClassrooms, classrooms]);

  // Update "Select All" checkbox state based on selection
  useEffect(() => {
    const classroomsWithSubjects = classrooms.filter(c => c.subjects.length > 0);
    if (selectedClasses.length === classroomsWithSubjects.length && classroomsWithSubjects.length > 0) {
      setSelectAllClassrooms(true);
    } else {
      setSelectAllClassrooms(false);
    }
  }, [selectedClasses.length, classrooms]);

  // Export timetable to Excel with awesome formatting
  const exportToExcel = (timetableData: Timetable | Record<string, Timetable>) => {
    try {
      const workbook = XLSX.utils.book_new();
      const selectedPeriod = academicPeriods.find(p => p.id === selectedAcademicPeriod);

      if (selectedTab === "single" && 'classroomId' in timetableData) {
        // Single timetable export with enhanced formatting
        const timetable = timetableData as Timetable;
        const worksheetData: string[][] = [];

        // Add school header
        worksheetData.push(['']);
        worksheetData.push(['🏫 SCHOOL MANAGEMENT SYSTEM']);
        worksheetData.push(['📅 TIMETABLE REPORT']);
        worksheetData.push(['']);
        
        // Add timetable details
        worksheetData.push(['Class:', timetable.classroomName]);
        worksheetData.push(['Branch:', timetable.gradeName]);
        worksheetData.push(['Academic Period:', `${selectedPeriod?.term} ${selectedPeriod?.academicYear}`]);
        worksheetData.push(['Generated Date:', new Date().toLocaleDateString()]);
        worksheetData.push(['']);

        // Add timetable header with styling
        const headerRow = ['⏰ Time', ...DAYS.map(day => `📅 ${day}`)];
        worksheetData.push(headerRow);

        // Add time slots with enhanced formatting
        TIME_SLOTS.forEach((timeSlot, index) => {
          const row = [`🕐 ${timeSlot}`];
          DAYS.forEach(day => {
            const slot = timetable.slots.find(
              s => s.day === day && s.startTime === timeSlot.split(' - ')[0]
            );
            if (slot) {
              if (slot.subjectName === 'Break') {
                row.push('☕ BREAK');
              } else {
                row.push(`📚 ${slot.subjectName}\n👨‍🏫 ${slot.teacherName}\n🏠 ${slot.roomName}`);
              }
            } else {
              row.push('❌ No Class');
            }
          });
          worksheetData.push(row);
        });

        // Add summary section
        worksheetData.push(['']);
        worksheetData.push(['📊 TIMETABLE SUMMARY']);
        worksheetData.push(['']);
        
        // Count subjects
        const subjectCounts: { [key: string]: number } = {};
        timetable.slots.forEach(slot => {
          if (slot.subjectName !== 'Break') {
            subjectCounts[slot.subjectName] = (subjectCounts[slot.subjectName] || 0) + 1;
          }
        });

        Object.entries(subjectCounts).forEach(([subject, count]) => {
          worksheetData.push([`📚 ${subject}:`, `${count} periods per week`]);
        });

        worksheetData.push(['']);
        worksheetData.push(['📝 Notes:']);
        worksheetData.push(['• This timetable was generated using AI technology']);
        worksheetData.push(['• All teacher and room assignments are optimized']);
        worksheetData.push(['• Break times are scheduled for student refreshment']);
        worksheetData.push(['• Please review and adjust as needed']);

        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
        
        // Apply styling to the worksheet
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        
        // Style the header rows
        for (let col = range.s.c; col <= range.e.c; col++) {
          const headerCell = XLSX.utils.encode_cell({ r: 1, c: col }); // School name
          const titleCell = XLSX.utils.encode_cell({ r: 2, c: col }); // Timetable report
          const detailsCell = XLSX.utils.encode_cell({ r: 3, c: col }); // Timetable report
          
          if (worksheet[headerCell]) {
            worksheet[headerCell].s = {
              font: { bold: true, size: 16, color: { rgb: "1F4E79" } },
              alignment: { horizontal: "center" }
            };
          }
          if (worksheet[titleCell]) {
            worksheet[titleCell].s = {
              font: { bold: true, size: 14, color: { rgb: "2E86AB" } },
              alignment: { horizontal: "center" }
            };
          }
          if (worksheet[detailsCell]) {
            worksheet[detailsCell].s = {
              font: { bold: true, size: 12, color: { rgb: "2E86AB" } },
              alignment: { horizontal: "center" }
            };
          }
        }

        // Style the timetable header
        const timetableHeaderRow = 9; // Adjust based on your data structure
        for (let col = range.s.c; col <= range.e.c; col++) {
          const cell = XLSX.utils.encode_cell({ r: timetableHeaderRow, c: col });
          if (worksheet[cell]) {
            worksheet[cell].s = {
              font: { bold: true, size: 12, color: { rgb: "FFFFFF" } },
              fill: { fgColor: { rgb: "2E86AB" } },
              alignment: { horizontal: "center", vertical: "center" },
              border: {
                top: { style: "thin" },
                bottom: { style: "thin" },
                left: { style: "thin" },
                right: { style: "thin" }
              }
            };
          }
        }

        // Style break cells
        for (let row = range.s.r; row <= range.e.r; row++) {
          for (let col = range.s.c; col <= range.e.c; col++) {
            const cell = XLSX.utils.encode_cell({ r: row, c: col });
            if (worksheet[cell] && worksheet[cell].v && worksheet[cell].v.includes('BREAK')) {
              worksheet[cell].s = {
                font: { bold: true, color: { rgb: "FF6B35" } },
                fill: { fgColor: { rgb: "FFF3E0" } },
                alignment: { horizontal: "center", vertical: "center" }
              };
            }
          }
        }

        // Set column widths
        worksheet['!cols'] = [
          { width: 15 }, // Time column
          ...DAYS.map(() => ({ width: 25 })) // Day columns
        ];

        XLSX.utils.book_append_sheet(workbook, worksheet, `${timetable.classroomName} Timetable`);
      } else {
        // Multiple timetables export with enhanced formatting
        const timetables = timetableData as Record<string, Timetable>;

        // Create a summary sheet
        const summaryData: string[][] = [];
        summaryData.push(['🏫 SCHOOL MANAGEMENT SYSTEM']);
        summaryData.push(['📅 MULTIPLE CLASSROOM TIMETABLE REPORT']);
        summaryData.push(['']);
        summaryData.push(['Academic Period:', `${selectedPeriod?.term} ${selectedPeriod?.academicYear}`]);
        summaryData.push(['Generated Date:', new Date().toLocaleDateString()]);
        summaryData.push(['Total Classrooms:', Object.keys(timetables).length.toString()]);
        summaryData.push(['']);

        // Add summary table
        summaryData.push(['📊 CLASSROOM SUMMARY']);
        summaryData.push(['Classroom', 'Branch', 'Total Periods', 'Subjects']);
        
        Object.values(timetables).forEach(timetable => {
          const subjectCounts: { [key: string]: number } = {};
          timetable.slots.forEach(slot => {
            if (slot.subjectName !== 'Break') {
              subjectCounts[slot.subjectName] = (subjectCounts[slot.subjectName] || 0) + 1;
            }
          });
          
          const totalPeriods = timetable.slots.filter(slot => slot.subjectName !== 'Break').length;
          const subjects = Object.keys(subjectCounts).join(', ');
          
          summaryData.push([timetable.classroomName, timetable.gradeName, totalPeriods.toString(), subjects]);
        });

        const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary');

        // Create individual timetable sheets
        Object.values(timetables).forEach(timetable => {
          const worksheetData: string[][] = [];

          // Add classroom header
          worksheetData.push(['']);
          worksheetData.push([`🏫 ${timetable.classroomName.toUpperCase()} TIMETABLE`]);
          worksheetData.push(['']);
          worksheetData.push(['Branch:', timetable.gradeName]);
          worksheetData.push(['Academic Period:', `${selectedPeriod?.term} ${selectedPeriod?.academicYear}`]);
          worksheetData.push(['']);

          // Add timetable header
          const headerRow = ['⏰ Time', ...DAYS.map(day => `📅 ${day}`)];
          worksheetData.push(headerRow);

          // Add time slots
          TIME_SLOTS.forEach(timeSlot => {
            const row = [`🕐 ${timeSlot}`];
            DAYS.forEach(day => {
              const slot = timetable.slots.find(
                s => s.day === day && s.startTime === timeSlot.split(' - ')[0]
              );
              if (slot) {
                if (slot.subjectName === 'Break') {
                  row.push('☕ BREAK');
                } else {
                  row.push(`📚 ${slot.subjectName}\n👨‍🏫 ${slot.teacherName}\n🏠 ${slot.roomName}`);
                }
              } else {
                row.push('❌ No Class');
              }
            });
            worksheetData.push(row);
          });

          // Add subject summary
          worksheetData.push(['']);
          worksheetData.push(['📚 SUBJECT SUMMARY']);
          
          const subjectCounts: { [key: string]: number } = {};
          timetable.slots.forEach(slot => {
            if (slot.subjectName !== 'Break') {
              subjectCounts[slot.subjectName] = (subjectCounts[slot.subjectName] || 0) + 1;
            }
          });

          Object.entries(subjectCounts).forEach(([subject, count]) => {
            worksheetData.push([`📚 ${subject}:`, `${count} periods per week`]);
          });

          const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
          
          // Apply similar styling as single timetable
          const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
          
          // Style headers
          for (let col = range.s.c; col <= range.e.c; col++) {
            const headerCell = XLSX.utils.encode_cell({ r: 1, c: col });
            if (worksheet[headerCell]) {
              worksheet[headerCell].s = {
                font: { bold: true, size: 14, color: { rgb: "1F4E79" } },
                alignment: { horizontal: "center" }
              };
            }
          }

          // Style timetable header
          const timetableHeaderRow = 6;
          for (let col = range.s.c; col <= range.e.c; col++) {
            const cell = XLSX.utils.encode_cell({ r: timetableHeaderRow, c: col });
            if (worksheet[cell]) {
              worksheet[cell].s = {
                font: { bold: true, size: 12, color: { rgb: "FFFFFF" } },
                fill: { fgColor: { rgb: "2E86AB" } },
                alignment: { horizontal: "center", vertical: "center" },
                border: {
                  top: { style: "thin" },
                  bottom: { style: "thin" },
                  left: { style: "thin" },
                  right: { style: "thin" }
                }
              };
            }
          }

          // Style break cells
          for (let row = range.s.r; row <= range.e.r; row++) {
            for (let col = range.s.c; col <= range.e.c; col++) {
              const cell = XLSX.utils.encode_cell({ r: row, c: col });
              if (worksheet[cell] && worksheet[cell].v && worksheet[cell].v.includes('BREAK')) {
                worksheet[cell].s = {
                  font: { bold: true, color: { rgb: "FF6B35" } },
                  fill: { fgColor: { rgb: "FFF3E0" } },
                  alignment: { horizontal: "center", vertical: "center" }
                };
              }
            }
          }

          // Set column widths
          worksheet['!cols'] = [
            { width: 15 },
            ...DAYS.map(() => ({ width: 25 }))
          ];

          XLSX.utils.book_append_sheet(workbook, worksheet, `${timetable.classroomName}`);
        });
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = selectedTab === "single"
        ? `${(timetableData as Timetable).classroomName}_Timetable_${selectedPeriod?.term}_${selectedPeriod?.academicYear}_${timestamp}.xlsx`
        : `All_Classrooms_Timetable_${selectedPeriod?.term}_${selectedPeriod?.academicYear}_${timestamp}.xlsx`;

      XLSX.writeFile(workbook, filename);
      toast.success(`🎉 Awesome timetable exported to ${filename}! ✨`);
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      toast.error("❌ Failed to export timetable");
    }
  };

  // Toggle classroom selection
  const toggleClassroomSelection = (classroomId: string) => {
    setSelectedClasses(prev => {
      if (prev.includes(classroomId)) {
        return prev.filter(id => id !== classroomId);
      } else {
        return [...prev, classroomId];
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-gradient-to-r from-blue-50 via-white to-indigo-50 backdrop-blur-md rounded-xl shadow-lg p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md">
              <BrainCircuit className="text-white" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-800">AI Timetable Generator</h1>
                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                  AI Ready
                </Badge>
              </div>
              <p className="text-gray-600 mt-1">Create optimized classroom schedules with intelligent scheduling</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 ml-auto">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center px-3 py-2 rounded-lg border bg-white">
                    <div className="flex items-center mr-2">
                      <BrainCircuit className={`h-4 w-4 mr-1.5 ${useAI ? "text-purple-600" : "text-gray-400"}`} />
                      <span className="text-sm font-medium">AI Assistant</span>
                    </div>
                    <Switch
                      checked={useAI}
                      onCheckedChange={setUseAI}
                      disabled={!aiAvailable}
                      className={!aiAvailable ? "opacity-70 cursor-not-allowed" : ""}
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs p-3">
                  <p className="text-sm">
                    Use AI to intelligently generate timetables with natural language prompts. This enables optimization based on your preferences and constraints.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="bg-white hover:bg-blue-50"
                onClick={() => {
                  setTimetable(null);
                  setTimetables({});
                }}
              >
                <RefreshCw className="mr-2" size={14} />
                Reset
              </Button>

              {/* Global Resolve Conflicts Button */}
              {(() => {
                const totalConflicts = (selectedTab === "single" && timetable?.conflicts?.length) || 
                  (selectedTab === "multiple" && Object.values(timetables).reduce((sum, t) => 
                    sum + (t.conflicts?.length || 0), 0
                  )) || 0;
                
                return totalConflicts > 0 ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-700"
                    onClick={() => {
                      if (selectedTab === "single" && timetable) {
                        resolveTimetableConflicts(
                          { [timetable.classroomId]: timetable },
                          [classrooms.find(c => c.id === timetable.classroomId)!],
                          teachers
                        );
                      } else if (selectedTab === "multiple" && Object.keys(timetables).length > 0) {
                        resolveTimetableConflicts(timetables, classrooms, teachers);
                      }
                    }}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <Loader2 className="mr-2 animate-spin" size={14} />
                    ) : (
                      <RefreshCw className="mr-2" size={14} />
                    )}
                    Resolve Conflicts ({totalConflicts})
                  </Button>
                ) : null;
              })()}

              <Button
                variant="outline"
                size="sm"
                className="bg-white hover:bg-blue-50"
                onClick={() => {
                  if (selectedTab === "single" && timetable) {
                    exportToExcel(timetable);
                  } else if (selectedTab === "multiple" && Object.keys(timetables).length > 0) {
                    exportToExcel(timetables);
                  }
                }}
                disabled={!timetable && Object.keys(timetables).length === 0}
              >
                <Download className="mr-2" size={14} />
                Export Excel
              </Button>
            </div>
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
        <div className="space-y-5">
          {/* Tabs for Single or Multiple Classrooms */}
          <Tabs
            defaultValue="single"
            value={selectedTab}
            onValueChange={(value) => setSelectedTab(value as "single" | "multiple")}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="single" className="flex items-center">
                <School className="mr-2 h-4 w-4" />
                Single Classroom
              </TabsTrigger>
              <TabsTrigger value="multiple" className="flex items-center">
                <SquareCheck className="mr-2 h-4 w-4" />
                Multiple Classrooms
              </TabsTrigger>
            </TabsList>

            <TabsContent value="single" className="space-y-4">
              {/* Academic Period Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-blue-600" />
                  Select Academic Period
                </label>
                <select
                  value={selectedAcademicPeriod}
                  onChange={(e) => setSelectedAcademicPeriod(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  disabled={loading}
                >
                  <option value="">Choose an academic period...</option>
                  {academicPeriods.map((period) => (
                    <option key={period.id} value={period.id}>
                      {period.term} - {period.academicYear} {period.isActive ? '(Active)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Single Classroom Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <School className="mr-2 h-4 w-4 text-blue-600" />
                  Select Classroom
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  disabled={loading || !selectedAcademicPeriod}
                >
                  <option value="">Choose a classroom...</option>
                  {classrooms.map((classroom) => (
                    <option key={classroom.id} value={classroom.id}>
                      {classroom.className} - {classroom.gradeName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Selected Class Subjects */}
              {selectedClassData && selectedClassData.subjects.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Book className="mr-2 h-4 w-4 text-blue-600" />
                    Subjects & Teachers for this Class
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {selectedClassData.subjects.map((subject) => (
                      <div key={subject.subjectId} className="flex items-center bg-blue-50 p-2 rounded-lg">
                        <div className="p-1.5 bg-blue-100 rounded-md mr-2">
                          <Book size={14} className="text-blue-700" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{subject.subjectName}</div>
                          <div className="text-xs text-gray-500">Teacher: {subject.teacherName}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="multiple" className="space-y-4">
              {/* Academic Period Selection for Multiple Classrooms */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-blue-600" />
                  Select Academic Period
                </label>
                <select
                  value={selectedAcademicPeriod}
                  onChange={(e) => setSelectedAcademicPeriod(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  disabled={loading}
                >
                  <option value="">Choose an academic period...</option>
                  {academicPeriods.map((period) => (
                    <option key={period.id} value={period.id}>
                      {period.term} - {period.academicYear} {period.isActive ? '(Active)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Help message when no academic period is selected */}
              {!selectedAcademicPeriod && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-start">
                    <Info className="h-4 w-4 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium">Please select an academic period first</p>
                      <p className="text-blue-600 mt-1">Once you select an academic period, you'll be able to choose classrooms and generate timetables.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Multiple Classroom Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center">
                    <SquareCheck className="mr-2 h-4 w-4 text-blue-600" />
                    Select Multiple Classrooms
                  </label>
                  <div className="flex items-center">
                    <Checkbox
                      id="selectAll"
                      checked={selectAllClassrooms}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          // Only select classrooms that have subjects
                          setSelectedClasses(classrooms.filter(c => c.subjects.length > 0).map(c => c.id));
                        } else {
                          setSelectedClasses([]);
                        }
                      }}
                      disabled={!selectedAcademicPeriod || classrooms.filter(c => c.subjects.length > 0).length === 0}
                    />
                    <label htmlFor="selectAll" className="ml-2 text-sm font-medium text-gray-700">
                      Select All ({classrooms.filter(c => c.subjects.length > 0).length})
                    </label>
                  </div>
                </div>

                <ScrollArea className="h-64 border rounded-md p-4">
                  <div className="space-y-2">
                    {classrooms.filter(c => c.subjects.length > 0).length === 0 ? (
                      <div className="text-center py-8">
                        <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">No classrooms with subjects found</p>
                        <p className="text-xs text-gray-500 mt-1">Please assign subjects to classrooms first</p>
                      </div>
                    ) : (
                      classrooms.map((classroom) => (
                      <div key={classroom.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`classroom-${classroom.id}`}
                            checked={selectedClasses.includes(classroom.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedClasses(prev => [...prev, classroom.id]);
                              } else {
                                setSelectedClasses(prev => prev.filter(id => id !== classroom.id));
                              }
                            }}
                            disabled={!selectedAcademicPeriod || classroom.subjects.length === 0}
                          />
                          <label
                            htmlFor={`classroom-${classroom.id}`}
                            className={`text-sm font-medium ${classroom.subjects.length === 0 ? 'text-gray-400' : ''}`}
                          >
                            {classroom.className} - {classroom.gradeName}
                            {classroom.subjects.length === 0 && (
                              <span className="ml-2 text-xs text-red-500">(No subjects)</span>
                            )}
                          </label>
                        </div>

                        <div className="flex items-center space-x-2">
                          {classroom.subjects.length === 0 && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <AlertCircle size={14} className="text-red-500" />
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>This classroom has no subjects assigned</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 flex items-center justify-center text-gray-500 hover:text-blue-600"
                            onClick={() => setExpandedClassroomId(expandedClassroomId === classroom.id ? null : classroom.id)}
                            disabled={classroom.subjects.length === 0}
                          >
                            {expandedClassroomId === classroom.id ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </Button>
                        </div>
                      </div>
                    ))
                    )}
                  </div>
                </ScrollArea>

                {/* Expanded Classroom Content - Show Subjects */}
                {classrooms.map((classroom) => (
                  expandedClassroomId === classroom.id && classroom.subjects.length > 0 && (
                    <div key={`expanded-${classroom.id}`} className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center mb-3">
                        <Book className="h-4 w-4 text-blue-600 mr-2" />
                        <h4 className="text-sm font-medium text-blue-900">
                          Subjects for {classroom.className} - {classroom.gradeName}
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {classroom.subjects.map((subject) => (
                          <div key={subject.subjectId} className="flex items-center bg-white p-2 rounded-lg border border-blue-100">
                            <div className="p-1.5 bg-blue-100 rounded-md mr-2">
                              <Book size={14} className="text-blue-700" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{subject.subjectName}</div>
                              <div className="text-xs text-gray-500">Teacher: {subject.teacherName}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                ))}

                <div className="mt-2 flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    {selectedClasses.length} of {classrooms.filter(c => c.subjects.length > 0).length} classrooms selected
                  </span>
                  {selectedClasses.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedClasses([])}
                    >
                      Clear Selection
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Time Slot Configuration */}
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <Clock className="mr-2 h-5 w-5 text-green-600" />
                Time Slot Configuration
              </CardTitle>
              <CardDescription>
                Configure your daily schedule time slots and breaks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Quick Time Slot Generator */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <Sparkles className="mr-2 h-4 w-4 text-blue-600" />
                      <h4 className="text-sm font-medium text-blue-900">Quick Time Slot Generator</h4>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const quickSlots = [
                          { startTime: "08:00", endTime: "08:40", isBreak: false },
                          { startTime: "08:40", endTime: "09:20", isBreak: false },
                          { startTime: "09:20", endTime: "10:00", isBreak: false },
                          { startTime: "10:00", endTime: "10:40", isBreak: false },
                          { startTime: "10:40", endTime: "11:20", isBreak: false },
                          { startTime: "11:20", endTime: "12:00", isBreak: false },
                          { startTime: "12:00", endTime: "12:40", isBreak: true }
                        ];
                        setTimeSlotConfig(quickSlots);
                        toast.success("Quick time slots generated successfully!");
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Quick Slots
                    </Button>
                  </div>
                  <p className="text-xs text-blue-700">
                    Click to automatically generate: 08:00-08:40, 08:40-09:20, 09:20-10:00, 10:00-10:40, 10:40-11:20, 11:20-12:00, 12:00-12:40 (Break)
                  </p>
                </div>

                {/* Custom Time Slot Generator */}
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <div className="flex items-center mb-3">
                    <Settings className="mr-2 h-4 w-4 text-purple-600" />
                    <h4 className="text-sm font-medium text-purple-900">Custom Time Slot Generator</h4>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-medium text-purple-700 mb-1 block">Start Time</label>
                      <Input
                        type="time"
                        id="custom-start-time"
                        defaultValue="08:00"
                        className="w-full text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium text-purple-700 mb-1 block">End Time</label>
                      <Input
                        type="time"
                        id="custom-end-time"
                        defaultValue="12:00"
                        className="w-full text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium text-purple-700 mb-1 block">Class Duration (min)</label>
                      <Input
                        type="number"
                        id="custom-duration"
                        defaultValue="40"
                        min="15"
                        max="120"
                        className="w-full text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium text-purple-700 mb-1 block">Break After (classes)</label>
                      <Input
                        type="number"
                        id="custom-break-after"
                        defaultValue="6"
                        min="1"
                        max="10"
                        className="w-full text-sm"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Checkbox id="custom-include-break" defaultChecked />
                      <label htmlFor="custom-include-break" className="text-xs text-purple-700">
                        Include breaks
                      </label>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const startTime = (document.getElementById('custom-start-time') as HTMLInputElement)?.value || "08:00";
                          const endTime = (document.getElementById('custom-end-time') as HTMLInputElement)?.value || "12:00";
                          const duration = parseInt((document.getElementById('custom-duration') as HTMLInputElement)?.value || "40");
                          const breakAfter = parseInt((document.getElementById('custom-break-after') as HTMLInputElement)?.value || "6");
                          const includeBreak = (document.getElementById('custom-include-break') as HTMLInputElement)?.checked;
                          
                          if (!startTime || !endTime || duration <= 0 || breakAfter <= 0) {
                            toast.error("Please fill in all fields with valid values");
                            return;
                          }
                          
                          const slots: { startTime: string; endTime: string; isBreak: boolean }[] = [];
                          let currentTime = new Date(`2000-01-01T${startTime}`);
                          const endDateTime = new Date(`2000-01-01T${endTime}`);
                          let periodCount = 0;
                          
                          while (currentTime < endDateTime) {
                            const slotStart = currentTime.toTimeString().slice(0, 5);
                            currentTime.setMinutes(currentTime.getMinutes() + duration);
                            const slotEnd = currentTime.toTimeString().slice(0, 5);
                            
                            if (new Date(`2000-01-01T${slotEnd}`) > endDateTime) {
                              break;
                            }
                            
                            periodCount++;
                            const isBreak = includeBreak && periodCount === breakAfter;
                            
                            slots.push({
                              startTime: slotStart,
                              endTime: slotEnd,
                              isBreak: isBreak
                            });
                            
                            if (isBreak) periodCount = 0;
                          }
                          
                          if (slots.length === 0) {
                            toast.error("No time slots could be generated with the given parameters");
                            return;
                          }
                          
                          const previewText = slots.map((slot, index) => 
                            `${index + 1}. ${slot.startTime}-${slot.endTime}${slot.isBreak ? ' (Break)' : ''}`
                          ).join(', ');
                          
                          toast.info(`Preview: ${previewText}`, {
                            duration: 5000,
                            description: `Total: ${slots.length} slots`
                          });
                        }}
                        className="text-purple-600 hover:text-purple-700"
                      >
                        <Eye className="mr-1 h-3 w-3" />
                        Preview
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const startTime = (document.getElementById('custom-start-time') as HTMLInputElement)?.value || "08:00";
                          const endTime = (document.getElementById('custom-end-time') as HTMLInputElement)?.value || "12:00";
                          const duration = parseInt((document.getElementById('custom-duration') as HTMLInputElement)?.value || "40");
                          const breakAfter = parseInt((document.getElementById('custom-break-after') as HTMLInputElement)?.value || "6");
                          const includeBreak = (document.getElementById('custom-include-break') as HTMLInputElement)?.checked;
                          
                          if (!startTime || !endTime || duration <= 0 || breakAfter <= 0) {
                            toast.error("Please fill in all fields with valid values");
                            return;
                          }
                          
                          const slots: { startTime: string; endTime: string; isBreak: boolean }[] = [];
                          let currentTime = new Date(`2000-01-01T${startTime}`);
                          const endDateTime = new Date(`2000-01-01T${endTime}`);
                          let periodCount = 0;
                            
                            while (currentTime < endDateTime) {
                            const slotStart = currentTime.toTimeString().slice(0, 5);
                            currentTime.setMinutes(currentTime.getMinutes() + duration);
                            const slotEnd = currentTime.toTimeString().slice(0, 5);
                            
                            // Check if we've exceeded the end time
                            if (new Date(`2000-01-01T${slotEnd}`) > endDateTime) {
                              break;
                            }
                            
                            periodCount++;
                            const isBreak = includeBreak && periodCount === breakAfter;
                            
                            slots.push({
                              startTime: slotStart,
                              endTime: slotEnd,
                              isBreak: isBreak
                            });
                            
                            // If this was a break, reset period count
                            if (isBreak) periodCount = 0;
                          }
                          
                          if (slots.length === 0) {
                            toast.error("No time slots could be generated with the given parameters");
                            return;
                          }
                          
                          setTimeSlotConfig(slots);
                          toast.success(`Generated ${slots.length} time slots: ${startTime} to ${endTime}, ${duration}min classes${includeBreak ? `, break after ${breakAfter} classes` : ''}`);
                        }}
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        Generate Custom Slots
                      </Button>
                    </div>
                  </div>
                  
                  <p className="text-xs text-purple-700 mt-2">
                    Set your own parameters: start time, end time, class duration, and break frequency
                  </p>
                </div>

                {/* Manual Time Slot Configuration */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-gray-700">Manual Configuration</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setTimeSlotConfig([{ startTime: "08:00", endTime: "09:00", isBreak: false }]);
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      Reset to Default
                    </Button>
                  </div>
                  
                  {timeSlotConfig.map((slot, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`break-${index}`}
                          checked={slot.isBreak}
                          onCheckedChange={(checked) => {
                            const newConfig = [...timeSlotConfig];
                            newConfig[index].isBreak = !!checked;
                            setTimeSlotConfig(newConfig);
                          }}
                        />
                        <label htmlFor={`break-${index}`} className="text-sm font-medium">
                          Break
                        </label>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => {
                            const newConfig = [...timeSlotConfig];
                            newConfig[index].startTime = e.target.value;
                            setTimeSlotConfig(newConfig);
                          }}
                          className="w-24"
                        />
                        <span className="text-gray-500">to</span>
                        <Input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => {
                            const newConfig = [...timeSlotConfig];
                            newConfig[index].endTime = e.target.value;
                            setTimeSlotConfig(newConfig);
                          }}
                          className="w-24"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const newConfig = [...timeSlotConfig];
                            newConfig.splice(index, 1);
                            setTimeSlotConfig(newConfig);
                          }}
                          disabled={timeSlotConfig.length <= 1}
                          className="h-8 w-8 p-0"
                        >
                          <Minus size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  <Button
                    variant="outline"
                    onClick={() => {
                      setTimeSlotConfig([...timeSlotConfig, { startTime: "13:00", endTime: "14:00", isBreak: false }]);
                    }}
                    className="w-full"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Time Slot
                  </Button>
                </div>

                {/* Current Schedule Display */}
                <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  <strong>Current Schedule:</strong> {TIME_SLOTS.join(', ')}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Integration Section */}
          <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <BrainCircuit className="mr-2 h-5 w-5 text-purple-600" />
                AI Timetable Assistant
                <Badge variant="outline" className="ml-2 bg-purple-100 text-purple-800 border-purple-200">
                  {aiAvailable ? "Active" : "Coming Soon"}
                </Badge>
              </CardTitle>
              <CardDescription>
                Tell the AI how you want your timetable organized using natural language
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Switch
                      id="ai-toggle"
                      checked={useAI}
                      onCheckedChange={setUseAI}
                      disabled={!aiAvailable}
                      className={!aiAvailable ? "opacity-70 cursor-not-allowed" : ""}
                    />
                    <label htmlFor="ai-toggle" className="ml-2 text-sm font-medium text-gray-700">
                      {useAI ? "AI Enabled" : "Basic Algorithm"}
                    </label>
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Info size={16} className="text-gray-500" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-sm">
                        <p>
                          AI mode uses advanced natural language processing to create optimal timetables based on your instructions.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                <div>
                  <label className="text-sm font-medium text-purple-700 mb-1 flex items-center">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Professional Timetable Requirements
                  </label>
                  <Textarea
                    placeholder={selectedTab === "single"
                      ? "Examples: 'Schedule Math and Science in morning slots (8:00-10:00)', 'History teacher (Fadumo Hassan) should teach every morning at 8:00 AM', 'Each class time is one hour from 8:00AM to 12:40PM', 'Teacher X should make time X on Day Y', 'Avoid consecutive heavy subjects like Math and Physics'"
                      : "Examples: 'Avoid teacher conflicts across all classrooms', 'Schedule core subjects in morning slots', 'Ensure Teacher Sarah Johnson teaches English at 8:00 AM on Monday in Class 10A', 'Each class time is one hour from 8:00AM to 12:40PM'"}
                    rows={4}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="w-full border border-purple-200 focus:ring-purple-400"
                    disabled={!useAI && !aiAvailable}
                  />
                  <p className="text-xs text-purple-600 mt-1">
                    💡 Tip: You can specify exact times like "Teacher X at 9:00 AM on Monday", time slots like "each class time is one hour from 8:00AM to 12:40PM", or general preferences like "Math in morning slots". Break times are automatically excluded from subject assignments.
                  </p>
                </div>

                {aiPrompt && (
                  <div className="bg-white p-3 rounded-md border border-purple-200">
                    <p className="text-xs text-purple-700 font-medium mb-1">AI will understand this as:</p>
                    <p className="text-sm text-gray-700">
                      Generate a timetable for {selectedTab === "single" ? "a single classroom" : `${selectedClasses.length} classrooms`} with the following constraints:
                      <br />
                      - {aiPrompt.split('.')[0]}
                      {aiPrompt.split('.').length > 1 && aiPrompt.split('.')[1] && (
                        <>
                          <br />
                          - {aiPrompt.split('.')[1].trim()}
                        </>
                      )}
                      <br />
                      - Avoid teacher conflicts
                      <br />
                      - Balance subject distribution
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Generate Button Card */}
          <Card className="border-t-4 border-t-blue-500 shadow-md">
            <CardContent className="pt-6 pb-4">
              <div className="flex flex-col space-y-4">
                {/* Generation Controls */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <div className="flex items-center space-x-2">
                    {selectedTab === "single" ? (
                      <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700 px-3 py-1">
                        <School className="mr-1 h-3.5 w-3.5" />
                        {selectedClass ? (classrooms.find(c => c.id === selectedClass)?.className || "Selected Classroom") : "No Classroom Selected"}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700 px-3 py-1">
                        <SquareCheck className="mr-1 h-3.5 w-3.5" />
                        {selectedClasses.length} {selectedClasses.length === 1 ? "Classroom" : "Classrooms"} Selected
                      </Badge>
                    )}

                    <Badge variant="outline" className={`px-3 py-1 ${useAI ? "bg-purple-50 border-purple-200 text-purple-700" : "bg-blue-50 border-blue-200 text-blue-700"}`}>
                      {useAI ? (
                        <>
                          <BrainCircuit className="mr-1 h-3.5 w-3.5" />
                          AI Powered
                        </>
                      ) : (
                        <>
                          <Settings className="mr-1 h-3.5 w-3.5" />
                          Standard Algorithm
                        </>
                      )}
                    </Badge>
                  </div>

                  <Button
                    onClick={() => {
                      if (selectedTab === "single") {
                        // Check if we have a selected classroom
                        if (!selectedClass) {
                          toast.error("Please select a classroom first");
                          return;
                        }

                        // Check if selected classroom has subjects
                        const classroom = classrooms.find(c => c.id === selectedClass);
                        if (!classroom || classroom.subjects.length === 0) {
                          toast.error("Selected classroom has no subjects assigned");
                          return;
                        }

                        generateSingleTimetable();
                      } else {
                        // Check if we have selected an academic period
                        if (!selectedAcademicPeriod) {
                          toast.error("Please select an academic period first");
                          return;
                        }

                        // Check if we have selected classrooms
                        if (selectedClasses.length === 0) {
                          toast.error("Please select at least one classroom");
                          return;
                        }

                        generateMultipleTimetables();
                      }
                    }}
                    disabled={isGenerating ||
                      loading ||
                      (selectedTab === "single" && (!selectedClass || !selectedClassData || selectedClassData.subjects.length === 0)) ||
                      (selectedTab === "multiple" && (!selectedAcademicPeriod || selectedClasses.length === 0))}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white w-full md:w-auto"
                    size="lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-2 animate-spin" size={16} />
                        {useAI ? "AI Processing..." : "Generating Timetables..."}
                      </>
                    ) : (
                      <>
                        {useAI ? (
                          <>
                            <BrainCircuit className="mr-2" size={16} />
                            Generate with AI
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-2" size={16} />
                            Generate Timetable{selectedTab === "multiple" && selectedClasses.length > 1 ? "s" : ""}
                          </>
                        )}
                      </>
                    )}
                  </Button>
                </div>

                {/* Progress Indicator */}
                {isGenerating && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">
                        {useAI
                          ? "AI is building optimal timetables..."
                          : `Processing ${selectedTab === "single" ? "classroom" : `${selectedClasses.length} classrooms`}...`}
                      </span>
                      <span className="text-sm font-medium text-blue-600">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {loading && (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="animate-spin text-blue-500 mr-2" size={20} />
              <span className="text-blue-600 font-medium">Loading classroom data...</span>
            </div>
          )}

          {!loading && classrooms.length === 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="pt-6">
                <div className="flex items-center text-red-600">
                  <Info className="h-5 w-5 mr-2" />
                  <p>No classrooms found. Please add classrooms with subjects first.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </motion.div>

      {/* Timetable Results Section */}
      {(selectedTab === "single" && timetable) || (selectedTab === "multiple" && Object.keys(timetables).length > 0) ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="space-y-6"
        >
          {/* Results Summary Card */}
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md border-0">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-xl">
                <FileCheck className="mr-2 text-blue-500" size={20} />
                Timetable Generation Results
              </CardTitle>
              <CardDescription>
                {selectedTab === "single"
                  ? "Generated timetable for a single classroom"
                  : `Generated timetables for ${Object.keys(timetables).length} classrooms`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                  <Calendar className="mr-1 h-3 w-3" /> {DAYS.length} Days/Week
                </Badge>
                <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                  <Clock className="mr-1 h-3 w-3" /> {TIME_SLOTS.length} Periods/Day
                </Badge>
                {useAI && (
                  <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-200">
                    <BrainCircuit className="mr-1 h-3 w-3" /> AI Generated
                  </Badge>
                )}
              </div>

              {/* AI Prompt Used */}
              {aiPrompt && (
                <div className="mt-4 bg-white p-3 rounded-lg border border-purple-100">
                  <div className="flex items-start">
                    <BrainCircuit size={16} className="text-purple-600 mt-0.5 mr-2 flex-shrink-0" />
                    <div className="text-sm text-purple-800">
                      <span className="font-medium">AI Instructions:</span> {aiPrompt}
                    </div>
                  </div>
                </div>
              )}

              {/* Conflict Resolution Button */}
              {selectedTab === "multiple" && Object.keys(timetables).length > 0 && (
                (() => {
                  const conflictAnalysis = detectConflicts(timetables);
                  return conflictAnalysis.totalConflicts > 0 ? (
                    <div className="mt-4 bg-amber-50 p-4 rounded-lg border border-amber-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start">
                          <AlertCircle size={16} className="text-amber-600 mt-0.5 mr-2 flex-shrink-0" />
                          <div className="text-sm text-amber-800">
                            <p className="font-medium">
                              Found {conflictAnalysis.totalConflicts} conflicts: {conflictAnalysis.teacherConflicts} teacher conflicts, {conflictAnalysis.subjectConflicts} subject conflicts
                            </p>
                            <p className="text-amber-600 mt-1">Use AI to automatically resolve these conflicts</p>
                            {conflictAnalysis.conflictSummary.length > 0 && (
                              <details className="mt-2">
                                <summary className="cursor-pointer text-amber-700 font-medium">View Conflict Details</summary>
                                <ul className="mt-1 space-y-1 text-xs">
                                  {conflictAnalysis.conflictSummary.slice(0, 3).map((conflict, index) => (
                                    <li key={index} className="text-amber-600">• {conflict}</li>
                                  ))}
                                  {conflictAnalysis.conflictSummary.length > 3 && (
                                    <li className="text-amber-500">... and {conflictAnalysis.conflictSummary.length - 3} more</li>
                                  )}
                                </ul>
                              </details>
                            )}
                          </div>
                        </div>
                        <Button
                          onClick={() => resolveTimetableConflicts(timetables, classrooms, teachers)}
                          disabled={isGenerating}
                          className="bg-amber-600 hover:bg-amber-700 text-white"
                          size="sm"
                        >
                          {isGenerating ? (
                            <>
                              <Loader2 className="mr-2 animate-spin" size={14} />
                              Resolving...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="mr-2" size={14} />
                              Resolve Conflicts
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ) : null;
                })()
              )}
            </CardContent>
          </Card>

          {/* Single Timetable View */}
          {selectedTab === "single" && timetable && (
            <Card className="shadow-lg overflow-hidden">
              <CardHeader className="pb-2 border-b bg-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center text-lg">
                    <GraduationCap className="mr-2 text-blue-500" size={18} />
                    {timetable.classroomName} - {timetable.gradeName}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {timetable.conflicts && timetable.conflicts.length > 0 && (
                      <Button
                        onClick={() => resolveTimetableConflicts(
                          { [timetable.classroomId]: timetable }, 
                          [classrooms.find(c => c.id === timetable.classroomId)!], 
                          teachers
                        )}
                        disabled={isGenerating}
                        className="bg-amber-600 hover:bg-amber-700 text-white"
                        size="sm"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="mr-2 animate-spin" size={14} />
                            Resolving...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="mr-2" size={14} />
                            Resolve Conflicts
                          </>
                        )}
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => exportToExcel(timetable)}>
                      <Download className="mr-2 h-4 w-4" /> Export Excel
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {/* Conflicts Warning */}
              {timetable.conflicts && timetable.conflicts.length > 0 && (
                <div className="px-6 py-3 bg-amber-50 border-b border-amber-100">
                  <div className="flex items-start text-amber-800">
                    <MessageSquare size={16} className="mt-0.5 mr-2 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">There are {timetable.conflicts.length} potential conflicts:</p>
                      <ul className="text-xs mt-1 space-y-1 pl-4">
                        {timetable.conflicts.map((conflict, index) => (
                          <li key={index}>• {conflict.description} ({conflict.day}, {conflict.timeSlot})</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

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

                          // Check if this slot has a conflict
                          const hasConflict = timetable.conflicts?.some(
                            c => c.day === day && c.timeSlot === timeSlot
                          );

                          return (
                            <td
                              key={`${day}-${timeSlot}`}
                              className={`px-6 py-4 ${hasConflict ? 'bg-amber-50' : ''}`}
                            >
                              {slot ? (
                                slot.subjectName === 'Break' ? (
                                  <div className="flex items-center space-x-2">
                                    <Clock className="text-orange-500" size={16} />
                                    <span className="text-sm font-medium text-orange-700">
                                      Break
                                    </span>
                                  </div>
                                ) : (
                                  <div className="space-y-1">
                                    <div className="flex items-center space-x-2">
                                      <Book className="text-blue-500" size={16} />
                                      <span className="text-sm font-medium text-gray-900">
                                        {slot.subjectName}
                                      </span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Users className="text-green-500" size={16} />
                                      <span className="text-sm text-gray-600">
                                        {slot.teacherName}
                                      </span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <School className="text-purple-500" size={16} />
                                      <span className="text-sm text-gray-600">
                                        {slot.roomName}
                                      </span>
                                    </div>
                                  </div>
                                )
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
            </Card>
          )}

          {/* Multiple Timetables View */}
          {selectedTab === "multiple" && Object.keys(timetables).length > 0 && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg shadow border flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-800">
                  {Object.keys(timetables).length} Classrooms Timetables
                </h3>
                <div className="flex items-center gap-2">
                  {(() => {
                    const totalConflicts = Object.values(timetables).reduce((sum, timetable) => 
                      sum + (timetable.conflicts?.length || 0), 0
                    );
                    return totalConflicts > 0 ? (
                      <Button
                        onClick={() => resolveTimetableConflicts(timetables, classrooms, teachers)}
                        disabled={isGenerating}
                        className="bg-amber-600 hover:bg-amber-700 text-white"
                        size="sm"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="mr-2 animate-spin" size={14} />
                            Resolving...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="mr-2" size={14} />
                            Resolve All Conflicts ({totalConflicts})
                          </>
                        )}
                      </Button>
                    ) : null;
                  })()}
                  <Button variant="outline" size="sm" onClick={() => exportToExcel(timetables)}>
                    <Download className="mr-2 h-4 w-4" /> Export All to Excel
                  </Button>
                </div>
              </div>

              <Accordion type="single" collapsible className="space-y-4">
                {Object.values(timetables).map((timetable) => (
                  <AccordionItem
                    key={timetable.classroomId}
                    value={timetable.classroomId}
                    className="bg-white shadow-md rounded-lg border overflow-hidden"
                  >
                    <AccordionTrigger className="px-6 py-4 hover:bg-gray-50 hover:no-underline">
                      <div className="flex items-center">
                        <GraduationCap className="mr-2 text-blue-500" size={18} />
                        <span>{timetable.classroomName} - {timetable.gradeName}</span>

                        {/* Show conflict indicator if any */}
                        {timetable.conflicts && timetable.conflicts.length > 0 && (
                          <Badge variant="outline" className="ml-2 bg-amber-100 text-amber-800 border-amber-200">
                            {timetable.conflicts.length} Conflicts
                          </Badge>
                        )}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {/* Conflicts Warning */}
                      {timetable.conflicts && timetable.conflicts.length > 0 && (
                        <div className="px-6 py-3 bg-amber-50 border-t border-b border-amber-100">
                          <div className="flex items-start text-amber-800">
                            <MessageSquare size={16} className="mt-0.5 mr-2 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium">There are {timetable.conflicts.length} potential conflicts:</p>
                              <ul className="text-xs mt-1 space-y-1 pl-4">
                                {timetable.conflicts.map((conflict, index) => (
                                  <li key={index}>• {conflict.description} ({conflict.day}, {conflict.timeSlot})</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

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

                                  // Check if this slot has a conflict
                                  const hasConflict = timetable.conflicts?.some(
                                    c => c.day === day && c.timeSlot === timeSlot
                                  );

                                  return (
                                    <td
                                      key={`${day}-${timeSlot}`}
                                      className={`px-6 py-4 ${hasConflict ? 'bg-amber-50' : ''}`}
                                    >
                                      {slot ? (
                                        slot.subjectName === 'Break' ? (
                                          <div className="flex items-center space-x-2">
                                            <Clock className="text-orange-500" size={16} />
                                            <span className="text-sm font-medium text-orange-700">
                                              Break
                                            </span>
                                          </div>
                                        ) : (
                                          <div className="space-y-1">
                                            <div className="flex items-center space-x-2">
                                              <Book className="text-blue-500" size={16} />
                                              <span className="text-sm font-medium text-gray-900">
                                                {slot.subjectName}
                                              </span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                              <Users className="text-green-500" size={16} />
                                              <span className="text-sm text-gray-600">
                                                {slot.teacherName}
                                              </span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                              <School className="text-purple-500" size={16} />
                                              <span className="text-sm text-gray-600">
                                                {slot.roomName}
                                              </span>
                                            </div>
                                          </div>
                                        )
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
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          )}
        </motion.div>
      ) : null}
    </div>
  );
};

export default TimetableManager;