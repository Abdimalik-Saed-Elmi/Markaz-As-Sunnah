import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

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

interface TimetableConflict {
  type: 'teacher' | 'room' | 'subject';
  day: string;
  timeSlot: string;
  description: string;
}

interface GenerationOptions {
  avoidTeacherConflicts?: boolean;
  distributeSubjectsEvenly?: boolean;
  avoidHeavySubjectsConsecutively?: boolean;
  preferMorningForDifficultSubjects?: boolean;
}

// POST: Generate a timetable for a classroom
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);

    // Check authorization
    if (!session || !["admin", "teacher"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { 
      classroomId, 
      subjects, 
      aiPrompt, 
      days, 
      timeSlots,
      useAI,
      options,
      allClassrooms // Optional: For multi-classroom scheduling to avoid conflicts
    } = body;

    // Validate classroom exists
    const classroom = await prisma.classroom.findUnique({
      where: { id: classroomId },
      include: {
        grade: true
      }
    });

    if (!classroom) {
      return NextResponse.json({ error: "Classroom not found" }, { status: 404 });
    }

    // In a real implementation, this is where you'd call your AI service
    // (like OpenAI or another LLM) to generate the timetable based on the prompt
    // For now, this is a placeholder algorithm

    // Simulated delay for processing
    const processingTime = useAI ? 2000 : 1000;
    await new Promise(resolve => setTimeout(resolve, processingTime));

    // Create timetable generation options with defaults
    const generationOptions = {
      avoidTeacherConflicts: options?.avoidTeacherConflicts ?? true,
      distributeSubjectsEvenly: options?.distributeSubjectsEvenly ?? true,
      avoidHeavySubjectsConsecutively: options?.avoidHeavySubjectsConsecutively ?? true,
      preferMorningForDifficultSubjects: options?.preferMorningForDifficultSubjects ?? true
    };

    // Create a basic timetable structure (this would come from the AI in a real implementation)
    const slots: TimeSlot[] = [];
    let slotId = 1;
    
    // Create a schedule that distributes subjects across the week
    // This is a simple implementation - in real AI, much more sophisticated algorithms would be used
    const subjectsByDay: Record<string, SubjectTeacher[]> = {};
    subjects.forEach((subject: SubjectTeacher, index: number) => {
      const dayIndex = index % days.length;
      const day = days[dayIndex];
      
      if (!subjectsByDay[day]) {
        subjectsByDay[day] = [];
      }
      
      // Add this subject to the day's list, possibly multiple times based on subject importance
      // In a real implementation, you'd have meta info about subject importance
      subjectsByDay[day].push(subject);
      
      // Add core subjects twice to ensure they appear more frequently
      if (
        subject.subjectName.includes("Math") || 
        subject.subjectName.includes("Science") ||
        subject.subjectName.includes("English")
      ) {
        // Find another day to add this subject again
        const nextDayIndex = (dayIndex + 2) % days.length;
        const nextDay = days[nextDayIndex];
        
        if (!subjectsByDay[nextDay]) {
          subjectsByDay[nextDay] = [];
        }
        
        subjectsByDay[nextDay].push(subject);
      }
    });
    
    // Now build the slots from the distributed subjects
    days.forEach((day: string) => {
      let daySubjects = subjectsByDay[day] || [];
      
      // If we don't have enough subjects for all time slots, repeat them
      while (daySubjects.length < timeSlots.length) {
        daySubjects = [...daySubjects, ...subjects.slice(0, timeSlots.length - daySubjects.length)];
      }
      
      timeSlots.forEach((timeSlot: string, timeIndex: number) => {
        const [startTime, endTime] = timeSlot.split(" - ");
        
        // Get a subject for this time slot
        // If respecting "preferMorningForDifficultSubjects", place "difficult" subjects in morning
        const subjectIndex = generationOptions.preferMorningForDifficultSubjects
          ? getSubjectIndexForTimeSlot(daySubjects, timeIndex, timeSlots.length)
          : timeIndex % daySubjects.length;
          
        const subject = daySubjects[subjectIndex];
        
        slots.push({
          id: `slot-${slotId++}`,
          day,
          startTime,
          endTime,
          subjectId: subject.subjectId,
          subjectName: subject.subjectName,
          teacherId: subject.teacherId,
          teacherName: subject.teacherName,
          roomId: classroomId,
          roomName: classroom.className
        });
      });
    });

    // Generate conflicts (if requested)
    let conflicts: TimetableConflict[] = [];
    
    if (generationOptions.avoidTeacherConflicts && allClassrooms) {
      // In a real implementation, we'd check all teachers' schedules across all classrooms
      // For now, just generate some sample conflicts
      
      // Pick a random day and time slot for a conflict
      const randomDay = days[Math.floor(Math.random() * days.length)];
      const randomTimeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
      
      // Find a teacher that might have a conflict
      const potentialConflictingTeacher = subjects[0]; // Just take the first teacher for demo
      
      conflicts.push({
        type: 'teacher',
        day: randomDay,
        timeSlot: randomTimeSlot,
        description: `${potentialConflictingTeacher.teacherName} has another class scheduled at this time`
      });
    }
    
    // If this is an AI-generated timetable, add some more sophisticated conflicts
    if (useAI) {
      // The real AI would find these conflicts and potentially resolve them
      // Here we're just simulating what the AI might identify
      
      if (subjects.length >= 2) {
        // Sample conflict: Two heavy subjects back-to-back
        const heavySubjects = subjects.filter((s: SubjectTeacher) => 
          s.subjectName.includes("Math") || 
          s.subjectName.includes("Physics") ||
          s.subjectName.includes("Chemistry")
        );
        
        if (heavySubjects.length >= 2) {
          conflicts.push({
            type: 'subject',
            day: days[days.length - 1],
            timeSlot: timeSlots[1],
            description: `Heavy subjects ${heavySubjects[0].subjectName} and ${heavySubjects[1].subjectName} scheduled back-to-back`
          });
        }
      }
    }

    // Construct the response
    const timetable = {
      classroomId,
      classroomName: classroom.className,
      gradeName: classroom.grade.gradeName,
      slots,
      conflicts
    };

    // In a real implementation, you might want to save this timetable to the database
    
    return NextResponse.json(timetable, { status: 201 });
  } catch (error) {
    console.error("Error generating timetable:", error);
    return NextResponse.json(
      { error: "Failed to generate timetable" },
      { status: 500 }
    );
  }
}

// Helper function to assign subjects to time slots based on difficulty
// Places more difficult subjects in the morning slots
function getSubjectIndexForTimeSlot(subjects: SubjectTeacher[], timeIndex: number, totalSlots: number): number {
  // Identify "difficult" subjects that should be in the morning
  const difficultSubjects = subjects.filter((s: SubjectTeacher) => 
    s.subjectName.includes("Math") || 
    s.subjectName.includes("Physics") ||
    s.subjectName.includes("Chemistry") ||
    s.subjectName.includes("Science")
  );
  
  // Early time slots (morning) - use first 40% of time slots for difficult subjects
  const morningCutoff = Math.floor(totalSlots * 0.4);
  
  if (timeIndex < morningCutoff && difficultSubjects.length > 0) {
    // For morning slots, pick from difficult subjects
    const subjectIndex = subjects.findIndex((s: SubjectTeacher) => 
      s.subjectName === difficultSubjects[timeIndex % difficultSubjects.length].subjectName
    );
    return subjectIndex >= 0 ? subjectIndex : timeIndex % subjects.length;
  }
  
  // For later slots, pick from remaining subjects
  return (timeIndex + difficultSubjects.length) % subjects.length;
}
