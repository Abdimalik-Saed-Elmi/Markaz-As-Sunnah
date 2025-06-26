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
  SquareCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import axios from "axios";
import { API } from "@/lib/config";

interface Teacher {
  id: string;
  name: string;
  subjects: string[];
  availability: {
    [key: string]: string[]; // day -> time slots available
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

interface SubjectTeacher {
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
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

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIME_SLOTS = [
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00", // Lunch break could be here
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
];

const TimetableManager = () => {
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [multipleMode, setMultipleMode] = useState<boolean>(false);
  const [useAI, setUseAI] = useState<boolean>(false);
  const [aiAvailable, setAiAvailable] = useState<boolean>(false); // Flag for when AI becomes available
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
  
  // Timetable generation options
  const [generationOptions, setGenerationOptions] = useState({
    avoidTeacherConflicts: true,
    distributeSubjectsEvenly: true,
    avoidHeavySubjectsConsecutively: true,
    preferMorningForDifficultSubjects: true
  });
  
  // View options
  const [expandedClassroom, setExpandedClassroom] = useState<string | null>(null);

  // Generate timetable for a single classroom
  const generateSingleTimetable = async () => {
    if (!selectedClass || !selectedClassData) {
      toast.error("Please select a class first");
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
      // Build the natural language prompt if using AI
      let effectivePrompt = "";
      if (useAI && aiAvailable) {
        effectivePrompt = aiPrompt || `Generate an optimal timetable for ${selectedClassData.className} distributing subjects evenly across the week`;
      }

      // Prepare the data for generating timetable
      const timetableRequest = {
        classroomId: selectedClass,
        subjects: selectedClassData.subjects,
        aiPrompt: effectivePrompt,
        useAI: useAI && aiAvailable, // Only use AI if it's both enabled and available
        days: DAYS,
        timeSlots: TIME_SLOTS,
        options: generationOptions
      };

      // Progress updates
      setProgress(20);
      await new Promise(resolve => setTimeout(resolve, 500));
      setProgress(40);
      
      if (useAI && aiAvailable) {
        // Show a preview of what the AI prompt will look like
        setGeneratedTimetablePreview(
          `Generating timetable for ${selectedClassData.className} with the following constraints:\n` +
          `- ${effectivePrompt}\n` +
          `- Avoid teacher conflicts\n` +
          `- Distribute subjects evenly`
        );
      }
      
      setProgress(60);
      
      // Call our API endpoint to generate the timetable
      const { data: generatedTimetable } = await axios.post(
        `${API}/admin/timetable/generate`, 
        timetableRequest
      );
      
      setProgress(90);

      setTimetable(generatedTimetable);
      
      // Also add to the multiple timetables object for consistency
      setTimetables(prev => ({
        ...prev,
        [selectedClass]: generatedTimetable
      }));
      
      toast.success(`Timetable generated successfully for ${selectedClassData.className}!`);
      
    } catch (error) {
      console.error("Error generating timetable:", error);
      toast.error("Failed to generate timetable. Please try again.");
    } finally {
      setProgress(100);
      setIsGenerating(false);
      setGeneratedTimetablePreview(null);
    }
  };
  
  // Generate timetables for multiple classrooms
  const generateMultipleTimetables = async () => {
    if (selectedClasses.length === 0) {
      toast.error("Please select at least one classroom");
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
        
        // Prepare the data for generating timetable
        const timetableRequest = {
          classroomId: classroom.id,
          subjects: classroom.subjects,
          aiPrompt: effectivePrompt,
          useAI: useAI && aiAvailable,
          days: DAYS,
          timeSlots: TIME_SLOTS,
          options: generationOptions,
          allClassrooms: selectedClasses.map(id => {
            const c = classrooms.find(classroom => classroom.id === id);
            return {
              id,
              name: c?.className || "",
              subjects: c?.subjects || []
            };
          })
        };
        
        // Send this data to our API endpoint
        const { data: generatedTimetable } = await axios.post(
          `${API}/admin/timetable/generate`, 
          timetableRequest
        );
        
        // Add to the timetables object
        setTimetables(prev => ({
          ...prev,
          [classroom.id]: generatedTimetable
        }));
        
        processedCount++;
        setProgress(Math.floor((processedCount / totalClassrooms) * 100));
      }
      
      toast.success(`Generated timetables for ${processedCount} classrooms successfully!`);
      
    } catch (error) {
      console.error("Error generating multiple timetables:", error);
      toast.error("Failed to generate timetables. Please try again.");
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

  // Check if AI is available (mock for now)
  useEffect(() => {
    // In a real implementation, this would check with your OpenAI/ChatGPT API credentials
    // to verify that the AI service is available and properly configured
    const checkAIAvailability = async () => {
      try {
        // Simulate API call to check AI availability
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // For demonstration purposes, setting to false to show "Coming Soon"
        // In production, this would be based on API key validity, etc.
        setAiAvailable(false);
        
        // If AI is available, fetch sample prompts, etc.
        if (false) { // Change to true when AI is ready
          setAiPrompt("Distribute core subjects (Math, Science) in morning slots. PE classes after lunch. Avoid scheduling the same teacher in multiple classrooms simultaneously.");
        }
      } catch (error) {
        console.error("Error checking AI availability:", error);
        setAiAvailable(false);
        setUseAI(false);
      }
    };
    
    checkAIAvailability();
  }, []);

  // Fetch classrooms data on component mount
  useEffect(() => {
    const fetchClassrooms = async () => {
      try {
        setLoading(true);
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
        console.error("Error fetching classrooms:", error);
        toast.error("Failed to load classrooms. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchClassrooms();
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
      setSelectedClasses(classrooms.map(c => c.id));
    } else if (selectedClasses.length === classrooms.length) {
      // User manually selected all classrooms
      setSelectAllClassrooms(true);
    }
  }, [selectAllClassrooms, classrooms]);
  
  // Toggle classroom selection
  const toggleClassroomSelection = (classroomId: string) => {
    setSelectedClasses(prev => {
      if (prev.includes(classroomId)) {
        // If we're removing a classroom, also uncheck "select all"
        setSelectAllClassrooms(false);
        return prev.filter(id => id !== classroomId);
      } else {
        // If after adding this, all classrooms are selected, check "select all"
        const newSelected = [...prev, classroomId];
        if (newSelected.length === classrooms.length) {
          setSelectAllClassrooms(true);
        }
        return newSelected;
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
                <Badge variant="outline" className={`${aiAvailable ? "bg-green-100 text-green-800 border-green-200" : "bg-amber-100 text-amber-800 border-amber-200"}`}>
                  {aiAvailable ? "AI Ready" : "AI Coming Soon"}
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
                    {aiAvailable 
                      ? "Use AI to intelligently generate timetables with natural language prompts. This enables optimization based on your preferences and constraints." 
                      : "AI timetable generation is coming soon! Our team is integrating ChatGPT API to automatically create optimized timetables from natural language prompts."}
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
                onClick={() => window.print()}
                disabled={!timetable && Object.keys(timetables).length === 0}
              >
                <Download className="mr-2" size={14} />
                Export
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
                  disabled={loading}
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
                        setSelectAllClassrooms(!!checked);
                        if (checked) {
                          setSelectedClasses(classrooms.map(c => c.id));
                        } else {
                          setSelectedClasses([]);
                        }
                      }}
                    />
                    <label htmlFor="selectAll" className="ml-2 text-sm font-medium text-gray-700">
                      Select All
                    </label>
                  </div>
                </div>
                
                <ScrollArea className="h-64 border rounded-md p-4">
                  <div className="space-y-2">
                    {classrooms.map((classroom) => (
                      <div key={classroom.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`classroom-${classroom.id}`}
                            checked={selectedClasses.includes(classroom.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedClasses(prev => {
                                  const newSelected = [...prev, classroom.id];
                                  if (newSelected.length === classrooms.length) {
                                    setSelectAllClassrooms(true);
                                  }
                                  return newSelected;
                                });
                              } else {
                                setSelectedClasses(prev => prev.filter(id => id !== classroom.id));
                                setSelectAllClassrooms(false);
                              }
                            }}
                          />
                          <label 
                            htmlFor={`classroom-${classroom.id}`}
                            className="text-sm font-medium"
                          >
                            {classroom.className} - {classroom.gradeName}
                          </label>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 flex items-center justify-center text-gray-500 hover:text-blue-600"
                          onClick={() => setExpandedClassroomId(expandedClassroomId === classroom.id ? null : classroom.id)}
                        >
                          {expandedClassroomId === classroom.id ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    {selectedClasses.length} of {classrooms.length} classrooms selected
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
                          {aiAvailable 
                            ? "AI mode uses advanced natural language processing to create optimal timetables based on your instructions." 
                            : "AI integration is coming soon! For now, the system uses a standard algorithm for timetable generation."}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-purple-700 mb-1 flex items-center">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Natural Language Prompt
                  </label>
                  <Textarea
                    placeholder={selectedTab === "single" 
                      ? "Example: Math classes in the morning, PE after lunch, and no more than 2 heavy subjects per day."
                      : "Example: Avoid scheduling the same teacher in different classrooms at the same time. Distribute difficult subjects evenly across the week."}
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="w-full border border-purple-200 focus:ring-purple-400"
                    disabled={!useAI && !aiAvailable}
                  />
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
                      (selectedTab === "multiple" && selectedClasses.length === 0)}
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
                  <Button variant="outline" size="sm" onClick={() => window.print()}>
                    <Download className="mr-2 h-4 w-4" /> Export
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
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Download className="mr-2 h-4 w-4" /> Export All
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