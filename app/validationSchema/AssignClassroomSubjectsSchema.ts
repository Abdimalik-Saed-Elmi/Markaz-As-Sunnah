import { z } from "zod";

// Base schema for classroom subject fields
const classroomSubjectBaseSchema = z.object({
    classroomId: z.string().min(1, "Classroom ID is required"),
    subjectId: z.string().min(1, "Subject ID is required"),
    teacherId: z.string().min(1, "Teacher ID is required"),
    schedule: z.string().min(1, "Schedule is required"),
  });
  
  // Schema for assigning multiple classroom subjects
  export const AssignClassroomSubjectsSchema = z.object({
    classroomId: z.string().min(1, "Classroom ID is required"),
    assignments: z.array(
      z.object({
        subjectId: z.string().min(1, "Subject ID is required"),
        teacherId: z.string().min(1, "Teacher ID is required"),
        schedule: z.string().min(1, "Schedule is required"),
      })
    ).min(1, "At least one assignment is required"),
  });
  
  // Type definitions based on schemas
  export type AssignClassroomSubjectsInput = z.infer<typeof AssignClassroomSubjectsSchema>;