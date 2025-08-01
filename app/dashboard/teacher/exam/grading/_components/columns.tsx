"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckCircle, Clock, XCircle, User, Calendar, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { useState, useEffect } from "react";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  image?: string;
}

interface ExamResult {
  id: string;
  studentId: string;
  examSubjectId: string;
  score: number;
  maxScore: number;
  comments: string | null;
  submittedAt: string | null;
  gradedAt: string | null;
  student: Student;
}

// Score Input Component to handle local state
const ScoreInput = ({ 
  examResultId, 
  initialScore, 
  maxScore, 
  onScoreChange 
}: { 
  examResultId: string; 
  initialScore: number; 
  maxScore: number; 
  onScoreChange: (examResultId: string, score: number) => void; 
}) => {
  const [localScore, setLocalScore] = useState(initialScore.toString());

  // Update local state when initialScore changes
  useEffect(() => {
    setLocalScore(initialScore.toString());
  }, [initialScore]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalScore(value);
  };

  const handleBlur = () => {
    const numValue = localScore === '' ? 0 : parseInt(localScore) || 0;
    const clampedValue = Math.max(0, Math.min(maxScore, numValue));
    onScoreChange(examResultId, clampedValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <Input
      type="number"
      min="0"
      max={maxScore}
      value={localScore}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="w-20 h-8 text-sm"
      placeholder="0"
    />
  );
};

// Comments Input Component to handle local state
const CommentsInput = ({ 
  examResultId, 
  initialComments, 
  onCommentsChange 
}: { 
  examResultId: string; 
  initialComments: string | null; 
  onCommentsChange: (examResultId: string, comments: string) => void; 
}) => {
  const [localComments, setLocalComments] = useState(initialComments || '');

  // Update local state when initialComments changes
  useEffect(() => {
    setLocalComments(initialComments || '');
  }, [initialComments]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setLocalComments(value);
    onCommentsChange(examResultId, value);
  };

  return (
    <div className="space-y-2">
      <Textarea
        value={localComments}
        onChange={handleChange}
        placeholder="Add comments..."
        className="w-48 h-16 text-sm resize-none"
        maxLength={500}
      />
      {localComments && (
        <div className="text-xs text-gray-500 flex items-center gap-1">
          <MessageSquare className="h-3 w-3" />
          {localComments.length}/500
        </div>
      )}
    </div>
  );
};

export const columns = (
  maxScore: number,
  onScoreChange: (examResultId: string, score: number) => void,
  onCommentsChange: (examResultId: string, comments: string) => void
): ColumnDef<ExamResult>[] => [
  {
    accessorKey: "student",
    header: "Student",
    cell: ({ row }) => {
      const student = row.original.student;
      return (
        <div className="flex items-center space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={student.image || undefined} />
            <AvatarFallback className="bg-blue-50 text-blue-600 text-xs">
              {student.firstName?.charAt(0) || ''}{student.lastName?.charAt(0) || ''}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium text-sm">
              {student.firstName} {student.lastName}
            </div>
            <div className="text-xs text-gray-500">ID: {student.studentId}</div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "score",
    header: "Score",
    cell: ({ row }) => {
      const examResult = row.original;
      const score = examResult.score;
      
      return (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <ScoreInput
              examResultId={examResult.id}
              initialScore={score}
              maxScore={maxScore}
              onScoreChange={onScoreChange}
            />
            <span className="text-sm text-gray-500">/ {maxScore}</span>
          </div>
          
          {score > 0 && (
            <div className="flex items-center space-x-2">
              <Badge 
                variant={score >= (maxScore * 0.4) ? "default" : "destructive"} 
                className="text-xs"
              >
                {((score / maxScore) * 100).toFixed(1)}%
              </Badge>
              {score >= (maxScore * 0.4) ? (
                <CheckCircle className="h-3 w-3 text-green-600" />
              ) : (
                <XCircle className="h-3 w-3 text-red-600" />
              )}
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const examResult = row.original;
      const hasScore = examResult.score > 0;
      const hasSubmission = examResult.submittedAt !== null;
      
      let status = 'Not Submitted';
      let icon = <Clock className="h-3 w-3" />;
      let className = 'text-gray-600 bg-gray-50 border-gray-200';
      
      if (hasSubmission && hasScore) {
        status = 'Graded';
        icon = <CheckCircle className="h-3 w-3" />;
        className = 'text-green-600 bg-green-50 border-green-200';
      } else if (hasSubmission && !hasScore) {
        status = 'Pending Grade';
        icon = <Clock className="h-3 w-3" />;
        className = 'text-yellow-600 bg-yellow-50 border-yellow-200';
      } else if (!hasSubmission) {
        status = 'Not Submitted';
        icon = <XCircle className="h-3 w-3" />;
        className = 'text-red-600 bg-red-50 border-red-200';
      }
      
      return (
        <Badge variant="outline" className={className}>
          <div className="flex items-center gap-1">
            {icon}
            {status}
          </div>
        </Badge>
      );
    },
  },
  {
    accessorKey: "submittedAt",
    header: "Submitted",
    cell: ({ row }) => {
      const submittedAt = row.original.submittedAt;
      
      if (!submittedAt) {
        return (
          <div className="text-sm text-gray-400 flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            Not submitted
          </div>
        );
      }
      
      return (
        <div className="text-sm text-gray-600 flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {format(new Date(submittedAt), 'MMM dd, yyyy HH:mm')}
        </div>
      );
    },
  },
  {
    accessorKey: "gradedAt",
    header: "Graded",
    cell: ({ row }) => {
      const gradedAt = row.original.gradedAt;
      
      if (!gradedAt) {
        return (
          <div className="text-sm text-gray-400 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Not graded
          </div>
        );
      }
      
      return (
        <div className="text-sm text-gray-600 flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          {format(new Date(gradedAt), 'MMM dd, yyyy HH:mm')}
        </div>
      );
    },
  },
  {
    accessorKey: "comments",
    header: "Comments",
    cell: ({ row }) => {
      const examResult = row.original;
      
      return (
        <CommentsInput
          examResultId={examResult.id}
          initialComments={examResult.comments}
          onCommentsChange={onCommentsChange}
        />
      );
    },
  },
]; 