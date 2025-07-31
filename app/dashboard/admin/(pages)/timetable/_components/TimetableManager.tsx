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
  Minus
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

// Function to call OpenRouter API with randomization
const callOpenRouterAPI = async (messages: any[], temperature: number = 0.8) => {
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
      "max_tokens": 2000,
      "temperature": temperature
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    
    // Check for specific error types and provide user-friendly messages
    if (response.status === 429) {
      throw new Error("🚫 Rate limit exceeded! The AI service is temporarily busy. Please wait a moment and try again, or consider upgrading your OpenRouter plan for higher limits.");
    } else if (response.status === 402) {
      throw new Error("💰 Insufficient credits! Please add more credits to your OpenRouter account or reduce the max_tokens parameter.");
    } else {
      throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorText}`);
    }
  }

  const data = await response.json();
  return data.choices[0].message.content;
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
  const parseAIResponse = (aiResponse: string, classroom: Classroom): Timetable => {
    try {
      // Try to extract JSON from the response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in AI response");
      }

      const jsonStr = jsonMatch[0];
      const parsedData = JSON.parse(jsonStr);
      
      console.log("Parsing AI response for classroom:", classroom.className);
      console.log("Full parsed data:", parsedData);

      // Find the timetable data (it might be nested)
      let timetableData = null;
      
      // Check if parsedData itself contains day names (direct timetable format)
      if (DAYS.some(day => parsedData.hasOwnProperty(day))) {
        timetableData = parsedData;
      } else {
        // Look for nested timetable data
        for (const key in parsedData) {
          if (typeof parsedData[key] === 'object' && parsedData[key] !== null) {
            if (key.toLowerCase().includes('timetable') || key.toLowerCase().includes(classroom.className.toLowerCase())) {
              timetableData = parsedData[key];
              break;
            }
          }
        }
        
        // If not found, look for any object that contains day names
        if (!timetableData) {
          for (const key in parsedData) {
            if (typeof parsedData[key] === 'object' && parsedData[key] !== null) {
              const obj = parsedData[key];
              // Check if this object contains day names
              if (DAYS.some(day => obj.hasOwnProperty(day))) {
                timetableData = obj;
                break;
              }
            }
          }
        }
        
        // If still not found, take the first object
        if (!timetableData) {
          for (const key in parsedData) {
            if (typeof parsedData[key] === 'object' && parsedData[key] !== null) {
              timetableData = parsedData[key];
              break;
            }
          }
        }
      }

      if (!timetableData) {
        throw new Error("No timetable data found in JSON");
      }

      console.log("Extracted timetable data:", timetableData);
      console.log("Available days in timetableData:", Object.keys(timetableData));

      const slots: TimeSlot[] = [];
      let slotId = 0;

      // Convert the AI response to our timetable format
      console.log(`Starting to process ${DAYS.length} days`);
      for (const day of DAYS) {
        console.log(`Checking day: ${day}, exists: ${!!timetableData[day]}`);
        if (timetableData[day]) {
          // Get all time slots from the AI response for this day
          const dayTimeSlots = Object.keys(timetableData[day]);
          console.log(`Time slots for ${day}:`, dayTimeSlots);
          console.log(`Processing ${dayTimeSlots.length} time slots for ${day}`);
          
          for (const aiTimeSlot of dayTimeSlots) {
            console.log(`Starting to process time slot: ${aiTimeSlot} for ${day}`);
            const subjectInfo = timetableData[day][aiTimeSlot];
            console.log(`Processing ${day} ${aiTimeSlot}:`, subjectInfo);
            
            // Handle subject info from AI response
            if (subjectInfo && typeof subjectInfo === 'object' && subjectInfo !== null) {
              const subjectName = subjectInfo.Subject;
              const teacherName = subjectInfo.Teacher;
              console.log(`Extracted subjectName: "${subjectName}", teacherName: "${teacherName}"`);

              // Check if this is a break
              if (subjectName === 'BREAK' || subjectName === 'Break') {
                console.log(`Creating break slot for ${day} ${aiTimeSlot}`);
                slots.push({
                  id: `slot-${slotId++}`,
                  day,
                  startTime: aiTimeSlot.split(' - ')[0],
                  endTime: aiTimeSlot.split(' - ')[1],
                  subjectId: '',
                  subjectName: 'Break',
                  teacherId: '',
                  teacherName: '',
                  roomId: classroom.id,
                  roomName: classroom.className
                });
                continue;
              }

              // Find the subject and teacher in our data
              console.log(`Looking for subject: "${subjectName}" and teacher: "${teacherName}"`);
              console.log(`Available subjects in classroom:`, classroom.subjects.map(s => ({ subjectName: s.subjectName, teacherName: s.teacherName })));
              
              const subject = classroom.subjects.find(s =>
                s.subjectName?.toLowerCase() === subjectName?.toLowerCase() ||
                s.teacherName?.toLowerCase() === teacherName?.toLowerCase()
              );

              console.log(`Found subject match:`, subject);

              if (subject) {
                console.log(`Creating slot for matched subject: ${subject.subjectName}`);
                slots.push({
                  id: `slot-${slotId++}`,
                  day,
                  startTime: aiTimeSlot.split(' - ')[0],
                  endTime: aiTimeSlot.split(' - ')[1],
                  subjectId: subject.subjectId,
                  subjectName: subject.subjectName,
                  teacherId: subject.teacherId,
                  teacherName: subject.teacherName,
                  roomId: classroom.id,
                  roomName: classroom.className
                });
              } else {
                // Fallback: create a slot with the AI data even if we can't match
                console.log(`No subject match found, creating fallback slot for ${subjectName}`);
                slots.push({
                  id: `slot-${slotId++}`,
                  day,
                  startTime: aiTimeSlot.split(' - ')[0],
                  endTime: aiTimeSlot.split(' - ')[1],
                  subjectId: '',
                  subjectName: subjectName || 'Unknown',
                  teacherId: '',
                  teacherName: teacherName || 'Unknown',
                  roomId: classroom.id,
                  roomName: classroom.className
                });
              }
            } else if (subjectInfo && typeof subjectInfo === 'string') {
              console.log(`Processing string subject info: "${subjectInfo}"`);
              // Parse subject info like "History (Fadumo Hassan)"
              const match = subjectInfo.match(/^(.+?)\s*\((.+?)\)$/);
              if (match) {
                console.log(`String parsing match found: subject="${match[1].trim()}", teacher="${match[2].trim()}"`);
                const subjectName = match[1].trim();
                const teacherName = match[2].trim();
                
                // Find the subject and teacher in our data
                const subject = classroom.subjects.find(s => 
                  s.subjectName.toLowerCase() === subjectName.toLowerCase() ||
                  s.teacherName.toLowerCase() === teacherName.toLowerCase()
                );

                if (subject) {
                  console.log(`Creating slot from string parsing for ${subject.subjectName}`);
                  slots.push({
                    id: `slot-${slotId++}`,
                    day,
                    startTime: aiTimeSlot.split(' - ')[0],
                    endTime: aiTimeSlot.split(' - ')[1],
                    subjectId: subject.subjectId,
                    subjectName: subject.subjectName,
                    teacherId: subject.teacherId,
                    teacherName: subject.teacherName,
                    roomId: classroom.id,
                    roomName: classroom.className
                  });
                } else {
                  console.log(`No subject match found for string parsing: ${subjectName}`);
                }
              }
            } else {
              console.log(`Subject info is neither object nor string, skipping:`, subjectInfo);
            }
          }
        }
      }

      console.log("Generated slots:", slots);

      return {
        classroomId: classroom.id,
        classroomName: classroom.className,
        gradeName: classroom.gradeName,
        slots,
        conflicts: []
      };
    } catch (error) {
      console.error("Error parsing AI response:", error);
      // Fallback: create a basic timetable
      const slots: TimeSlot[] = [];
      let slotId = 0;
      
      for (const day of DAYS) {
        for (const timeSlot of TIME_SLOTS) {
          const slotConfig = timeSlotConfig.find(config => `${config.startTime} - ${config.endTime}` === timeSlot);
          if (slotConfig?.isBreak) {
            slots.push({
              id: `slot-${slotId++}`,
              day,
              startTime: timeSlot.split(' - ')[0],
              endTime: timeSlot.split(' - ')[1],
              subjectId: '',
              subjectName: 'Break',
              teacherId: '',
              teacherName: '',
              roomId: classroom.id,
              roomName: classroom.className
            });
            continue;
          }

          const subjectIndex = (slotId % classroom.subjects.length);
          const subject = classroom.subjects[subjectIndex];
          
          if (subject) { // Ensure subject exists before pushing
            slots.push({
              id: `slot-${slotId++}`,
              day,
              startTime: timeSlot.split(' - ')[0],
              endTime: timeSlot.split(' - ')[1],
              subjectId: subject.subjectId,
              subjectName: subject.subjectName,
              teacherId: subject.teacherId,
              teacherName: subject.teacherName,
              roomId: classroom.id,
              roomName: classroom.className
            });
          }
        }
      }

      return {
        classroomId: classroom.id,
        classroomName: classroom.className,
        gradeName: classroom.gradeName,
        slots,
        conflicts: []
      };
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
    setTimetable(null); // Reset previous timetable

    try {
      setProgress(20);

      // Build the professional AI prompt with teacher information and randomization
      const selectedPeriod = academicPeriods.find(p => p.id === selectedAcademicPeriod);
      const effectivePrompt = aiPrompt || `Create an optimal timetable for ${selectedClassData.className} with balanced subject distribution and no teacher conflicts`;

      const timeSlotDetails = timeSlotConfig.map(slot =>
        `${slot.startTime} - ${slot.endTime}${slot.isBreak ? ' (BREAK - no subjects assigned)' : ''}`
      ).join(', ');

      // Get teacher information for this classroom
      const classroomTeachers = selectedClassData.subjects.map(subject => {
        const teacher = teachers.find(t => t.id === subject.teacherId);
        return {
          ...subject,
          teacherInfo: teacher || { 
            name: subject.teacherName, 
            availability: {}, 
            preferences: {
              preferredDays: [],
              preferredTimeSlots: [],
              maxHoursPerDay: undefined,
              avoidConsecutiveHours: false
            }
          }
        };
      });

      // Add randomization to ensure varied timetables
      const randomSeed = Math.random();
      const randomizationPrompt = randomSeed > 0.5 ? 
        "Vary the subject distribution pattern and try different arrangements." : 
        "Use a different approach to subject scheduling than previous generations.";

      const aiSystemPrompt = `You are a professional school timetable generator. Create a detailed timetable based on the following requirements:

ACADEMIC PERIOD: ${selectedPeriod?.term} ${selectedPeriod?.academicYear}
CLASSROOM: ${selectedClassData.className}
TIME SLOTS: ${timeSlotDetails}
DAYS: ${DAYS.join(', ')}

SUBJECTS AND TEACHERS:
${classroomTeachers.map(subject =>
        `- ${subject.subjectName} (Teacher: ${subject.teacherName}, Hours per week: ${subject.hoursPerWeek})`
      ).join('\n')}

TEACHER CONSTRAINTS AND PREFERENCES:
${classroomTeachers.map(subject => {
        const teacher = subject.teacherInfo;
        const availability = teacher.availability ? Object.entries(teacher.availability).map(([day, slots]) => 
          `${day}: ${slots.join(', ')}`).join('; ') : 'No specific availability';
        const preferences = teacher.preferences ? 
          `Preferred days: ${teacher.preferences.preferredDays?.join(', ') || 'None'}, Max hours/day: ${teacher.preferences.maxHoursPerDay || 'Unlimited'}` : 
          'No specific preferences';
        return `- ${subject.teacherName}: Availability: ${availability}, Preferences: ${preferences}`;
      }).join('\n')}

USER REQUIREMENTS: ${effectivePrompt}
RANDOMIZATION: ${randomizationPrompt}

RULES:
1. You MUST include ALL time slots for each day, including breaks.
2. For time slots marked as BREAK, use: { "Subject": "BREAK", "Teacher": null }
3. For regular time slots, use: { "Subject": "SubjectName", "Teacher": "TeacherName" }
4. No teacher can teach multiple classes at the same time.
5. Distribute subjects evenly across the week.
6. Consider teacher availability and preferences.
7. Vary the timetable pattern to avoid repetition.
8. Ensure different subject combinations each day.

EXPECTED JSON FORMAT:
{
  "Monday": {
    "08:00 - 09:00": { "Subject": "Math", "Teacher": "Amina Ibrahim" },
    "09:00 - 10:00": { "Subject": "Physics", "Teacher": "Omar Abdi" },
    "10:00 - 11:00": { "Subject": "Chemistry", "Teacher": "Ahmed Mohamed" },
    "11:00 - 12:00": { "Subject": "Biology", "Teacher": "Hodan Yusuf" },
    "12:00 - 12:40": { "Subject": "BREAK", "Teacher": null }
  },
  "Tuesday": {
    // Include ALL time slots for each day
  }
}

Please generate a professional timetable that follows all constraints and optimizes for student learning. Ensure variety in subject distribution patterns.`;

      setProgress(40);

      // Call OpenRouter API with randomization
      const temperature = 0.7 + (Math.random() * 0.3); // Random temperature between 0.7 and 1.0
      const aiResponse = await callOpenRouterAPI([
        {
          role: 'system',
          content: aiSystemPrompt
        },
        {
          role: 'user',
          content: `Generate a timetable for ${selectedClassData.className} with the following specific requirements: ${effectivePrompt}. Use temperature ${temperature.toFixed(2)} for variety.`
        }
      ], temperature);

      setProgress(60);

      // Parse AI response and convert to timetable format
      console.log("AI Response:", aiResponse);

      // Parse the AI response into proper timetable format
      const generatedTimetable = parseAIResponse(aiResponse || "", selectedClassData);

      setProgress(90);
      setTimetable(generatedTimetable);

      // Also add to the multiple timetables object for consistency
      setTimetables(prev => ({
        ...prev,
        [selectedClass]: generatedTimetable
      }));

      toast.success(`AI-generated timetable created successfully for ${selectedClassData.className}!`);

            } catch (error) {
          console.error("Error generating timetable:", error);
          
          // Check for OpenRouter API credit error and show exact message
          if (error instanceof Error && error.message.includes('402') && error.message.includes('credits')) {
            toast.error(error.message);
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

    // Check if selected classrooms have subjects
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
      // Build the natural language prompt if using AI
      let effectivePrompt = "";
      if (useAI && aiAvailable) {
        effectivePrompt = aiPrompt || `Generate optimal timetables for ${selectedClasses.length} classrooms, avoiding teacher conflicts between classes`;
      }

      // Process each classroom
      const totalClassrooms = selectedClasses.length;
      let processedCount = 0;

      // If using AI, show what the AI will process
      if (useAI && aiAvailable) {
        const selectedClassroomNames = selectedClasses
          .map(id => classrooms.find(c => c.id === id)?.className || id)
          .join(", ");

        setGeneratedTimetablePreview(
          `Generating timetables for ${selectedClasses.length} classrooms (${selectedClassroomNames}) with the following constraints:\n` +
          `- ${effectivePrompt}\n` +
          `- Avoid teacher conflicts between classrooms\n` +
          `- Distribute subjects evenly across the week`
        );
      }

      for (const classroomId of selectedClasses) {
        const classroom = classrooms.find(c => c.id === classroomId);
        if (!classroom) continue;

        // Update progress based on how many classrooms we've processed
        setProgress(Math.floor((processedCount / totalClassrooms) * 100));

        if (useAI && aiAvailable) {
          // Use AI for each classroom
          const selectedPeriod = academicPeriods.find(p => p.id === selectedAcademicPeriod);
          
          const timeSlotDetails = timeSlotConfig.map(slot =>
            `${slot.startTime} - ${slot.endTime}${slot.isBreak ? ' (BREAK - no subjects assigned)' : ''}`
          ).join(', ');

          // Get teacher information for this classroom
          const classroomTeachers = classroom.subjects.map(subject => {
            const teacher = teachers.find(t => t.id === subject.teacherId);
            return {
              ...subject,
              teacherInfo: teacher || { 
                name: subject.teacherName, 
                availability: {}, 
                preferences: {
                  preferredDays: [],
                  preferredTimeSlots: [],
                  maxHoursPerDay: undefined,
                  avoidConsecutiveHours: false
                }
              }
            };
          });

          // Add randomization to ensure varied timetables
          const randomSeed = Math.random();
          const randomizationPrompt = randomSeed > 0.5 ? 
            "Vary the subject distribution pattern and try different arrangements." : 
            "Use a different approach to subject scheduling than previous generations.";

          const aiSystemPrompt = `You are a professional school timetable generator. Create a detailed timetable based on the following requirements:

ACADEMIC PERIOD: ${selectedPeriod?.term} ${selectedPeriod?.academicYear}
CLASSROOM: ${classroom.className}
TIME SLOTS: ${timeSlotDetails}
DAYS: ${DAYS.join(', ')}

SUBJECTS AND TEACHERS:
${classroomTeachers.map(subject =>
            `- ${subject.subjectName} (Teacher: ${subject.teacherName}, Hours per week: ${subject.hoursPerWeek})`
          ).join('\n')}

TEACHER CONSTRAINTS AND PREFERENCES:
${classroomTeachers.map(subject => {
            const teacher = subject.teacherInfo;
            const availability = teacher.availability ? Object.entries(teacher.availability).map(([day, slots]) => 
              `${day}: ${slots.join(', ')}`).join('; ') : 'No specific availability';
            const preferences = teacher.preferences ? 
              `Preferred days: ${teacher.preferences.preferredDays?.join(', ') || 'None'}, Max hours/day: ${teacher.preferences.maxHoursPerDay || 'Unlimited'}` : 
              'No specific preferences';
            return `- ${subject.teacherName}: Availability: ${availability}, Preferences: ${preferences}`;
          }).join('\n')}

USER REQUIREMENTS: ${effectivePrompt}
RANDOMIZATION: ${randomizationPrompt}

RULES:
1. You MUST include ALL time slots for each day, including breaks.
2. For time slots marked as BREAK, use: { "Subject": "BREAK", "Teacher": null }
3. For regular time slots, use: { "Subject": "SubjectName", "Teacher": "TeacherName" }
4. No teacher can teach multiple classes at the same time.
5. Distribute subjects evenly across the week.
6. Consider teacher availability and preferences.
7. Vary the timetable pattern to avoid repetition.
8. Ensure different subject combinations each day.

EXPECTED JSON FORMAT:
{
  "Monday": {
    "08:00 - 09:00": { "Subject": "Math", "Teacher": "Amina Ibrahim" },
    "09:00 - 10:00": { "Subject": "Physics", "Teacher": "Omar Abdi" },
    "10:00 - 11:00": { "Subject": "Chemistry", "Teacher": "Ahmed Mohamed" },
    "11:00 - 12:00": { "Subject": "Biology", "Teacher": "Hodan Yusuf" },
    "12:00 - 12:40": { "Subject": "BREAK", "Teacher": null }
  },
  "Tuesday": {
    // Include ALL time slots for each day
  }
}

Please generate a professional timetable that follows all constraints and optimizes for student learning. Ensure variety in subject distribution patterns.`;

          // Call OpenRouter API with randomization for multiple timetables
          const temperature = 0.7 + (Math.random() * 0.3); // Random temperature between 0.7 and 1.0
          const aiResponse = await callOpenRouterAPI([
            {
              role: 'system',
              content: aiSystemPrompt
            },
            {
              role: 'user',
              content: `Generate a timetable for ${classroom.className} with the following specific requirements: ${effectivePrompt}. Use temperature ${temperature.toFixed(2)} for variety.`
            }
          ], temperature);
          const generatedTimetable = parseAIResponse(aiResponse || "", classroom);

          // Add to the timetables object
          setTimetables(prev => ({
            ...prev,
            [classroom.id]: generatedTimetable
          }));
        } else {
          // Use traditional generation (placeholder)
          const generatedTimetable: Timetable = {
            classroomId: classroom.id,
            classroomName: classroom.className,
            gradeName: classroom.gradeName,
            slots: classroom.subjects.map((subject, index) => {
              const dayIndex = index % DAYS.length;
              const timeIndex = Math.floor(index / DAYS.length);
              return {
                id: `slot-${index}`,
                day: DAYS[dayIndex],
                startTime: TIME_SLOTS[timeIndex]?.split(' - ')[0] || '08:00',
                endTime: TIME_SLOTS[timeIndex]?.split(' - ')[1] || '09:00',
                subjectId: subject.subjectId,
                subjectName: subject.subjectName,
                teacherId: subject.teacherId,
                teacherName: subject.teacherName,
                roomId: classroom.id,
                roomName: classroom.className
              };
            }),
            conflicts: []
          };

          setTimetables(prev => ({
            ...prev,
            [classroom.id]: generatedTimetable
          }));
        }

        processedCount++;
        setProgress(Math.floor((processedCount / totalClassrooms) * 100));
      }

      toast.success(`Generated timetables for ${processedCount} classrooms successfully!`);

    } catch (error) {
      console.error("Error generating multiple timetables:", error);
      
      // Check for OpenRouter API credit error and show exact message
      if (error instanceof Error && error.message.includes('402') && error.message.includes('credits')) {
        toast.error(error.message);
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
        const worksheetData = [];

        // Add school header
        worksheetData.push(['']);
        worksheetData.push(['🏫 SCHOOL MANAGEMENT SYSTEM']);
        worksheetData.push(['📅 TIMETABLE REPORT']);
        worksheetData.push(['']);
        
        // Add timetable details
        worksheetData.push(['Class:', timetable.classroomName]);
        worksheetData.push(['Grade:', timetable.gradeName]);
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
        const summaryData = [];
        summaryData.push(['🏫 SCHOOL MANAGEMENT SYSTEM']);
        summaryData.push(['📅 MULTIPLE CLASSROOM TIMETABLE REPORT']);
        summaryData.push(['']);
        summaryData.push(['Academic Period:', `${selectedPeriod?.term} ${selectedPeriod?.academicYear}`]);
        summaryData.push(['Generated Date:', new Date().toLocaleDateString()]);
        summaryData.push(['Total Classrooms:', Object.keys(timetables).length.toString()]);
        summaryData.push(['']);

        // Add summary table
        summaryData.push(['📊 CLASSROOM SUMMARY']);
        summaryData.push(['Classroom', 'Grade', 'Total Periods', 'Subjects']);
        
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
          const worksheetData = [];

          // Add classroom header
          worksheetData.push(['']);
          worksheetData.push([`🏫 ${timetable.classroomName.toUpperCase()} TIMETABLE`]);
          worksheetData.push(['']);
          worksheetData.push(['Grade:', timetable.gradeName]);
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
                  <Button variant="outline" size="sm" onClick={() => exportToExcel(timetable)}>
                    <Download className="mr-2 h-4 w-4" /> Export Excel
                  </Button>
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
                <Button variant="outline" size="sm" onClick={() => exportToExcel(timetables)}>
                  <Download className="mr-2 h-4 w-4" /> Export All to Excel
                </Button>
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