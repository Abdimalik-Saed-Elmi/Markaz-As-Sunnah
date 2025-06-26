"use client";
import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast, Toaster } from "sonner";
import { Loader2, Trash2, Trash, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/config";
import { useQueryClient } from "@tanstack/react-query";

interface DeleteAlertDialogProps {
  id: string;
  type: string;
  route: string;
  variant?: "button" | "icon";
  size?: "default" | "icon" | "sm";
  tooltipText?: string;
  className?: string;
}

interface AssociationError {
  error: string;
  associations?: Record<string, number>;
  details?: Record<string, string | null>;
  exams?: Array<{ id: string; name: string }>;
  students?: Array<{ id: string; name: string }>;
  classrooms?: Array<{ id: string; className: string }>;
  count?: number;
}

const DeleteAlertDialog = ({
  id,
  type,
  route,
  variant = "button",
  size = "default",
  tooltipText,
  className = "",
}: DeleteAlertDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [associationError, setAssociationError] = useState<AssociationError | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  // Format type to singular form
  const formatType = (type: string) => {
    if (type.endsWith("ies")) return type.slice(0, -3) + "y"; // e.g. "companies" → "company"
    if (type.endsWith("es")) return type.slice(0, -2); // e.g. "classes" → "class"
    return type.slice(0, -1); // e.g. "employees" → "employee"
  };

  const formattedType = formatType(type);
  const capitalizedFormattedType =
    formattedType.charAt(0).toUpperCase() + formattedType.slice(1);

  const handleDelete = async () => {
    setLoading(true);
    setAssociationError(null);
    try {
      await axios.delete(`${API}/${route}/${id}`);
      queryClient.invalidateQueries({ queryKey: [type] });

      router.refresh();
      toast.success(`${capitalizedFormattedType} deleted successfully!`);
      setIsDialogOpen(false);
    } catch (error: any) {
      console.error("Error during deletion:", error);

      // Handle 409 Conflict specifically for associated records
      if (error?.response?.status === 409) {
        setAssociationError(error.response.data);
        // Also show a toast for 409 errors
        toast.error("Cannot delete due to existing associations");
      } else {
        const errorMessage = error?.response?.data?.error || "Something went wrong";
        toast.error(errorMessage);
        setIsDialogOpen(false);
      }
    } finally {
      setLoading(false);
    }
  };

  // Button variants based on props
  const renderTriggerButton = () => {
    // Icon variant - just the icon button
    if (variant === "icon") {
      return (
        <Button
          variant="ghost"
          size={size}
          className={`text-red-600 hover:bg-red-50 transition-colors rounded-full ${className}`}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      );
    }

    // Default button with text and icon
    return (
      <Button
        variant="destructive"
        size={size}
        className={`flex items-center gap-2 px-4 py-2 text-white bg-red-600 hover:bg-red-700 transition-all duration-200 ${className}`}
        disabled={loading}
      >
        <Trash className="h-4 w-4" />
        {loading ? (
          <>
            Deleting...
            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          </>
        ) : (
          "Delete"
        )}
      </Button>
    );
  };

  // Render details of association conflicts
  const renderAssociationDetails = () => {
    if (!associationError) return null;

    // For simple listings like exams, students, etc.
    if (associationError.count && (associationError.exams || associationError.students || associationError.classrooms)) {
      const items = associationError.exams || associationError.students || associationError.classrooms || [];
      const itemType = associationError.exams ? "exams" :
        associationError.students ? "students" :
          associationError.classrooms ? "classrooms" : "items";

      return (
        <div className="mt-4">
          <p className="text-sm font-medium text-amber-600 mb-2">
            <AlertTriangle className="h-4 w-4 inline-block mr-2" />
            This {formattedType} has {associationError.count} associated {itemType}:
          </p>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
            {items.map((item: any) => (
              <li key={item.id}>
                {item.name || (item.className ? `Class ${item.className}` : item.id)}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    // For more complex association details
    if (associationError.details) {
      return (
        <div className="mt-4">
          <p className="text-sm font-medium text-amber-600 mb-2">
            <AlertTriangle className="h-4 w-4 inline-block mr-2" />
            This {formattedType} has the following associations:
          </p>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
            {Object.entries(associationError.details)
              .filter(([_, value]) => value !== null)
              .map(([key, value]) => (
                <li key={key}>{value}</li>
              ))}
          </ul>
        </div>
      );
    }

    // Fallback for simple error message
    return (
      <div className="mt-4">
        <p className="text-sm font-medium text-red-600">
          <AlertTriangle className="h-4 w-4 inline-block mr-2" />
          {associationError.error}
        </p>
      </div>
    );
  };

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger asChild onClick={() => {
      setAssociationError(null);
      setIsDialogOpen(true);
      }}>
      {renderTriggerButton()}
      </AlertDialogTrigger>

      <AlertDialogContent className="max-w-md w-full rounded-lg overflow-hidden border-0 shadow-xl animate-in fade-in-0 zoom-in-95 data-[state=open]:animate-in data-[state=closed]:animate-out">
      <AlertDialogHeader className={`${associationError ? "border-l-4 border-amber-500" : ""} pb-2`}>
        <AlertDialogTitle className="text-xl font-semibold flex items-center gap-2">
        {associationError ? (
          <>
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          <span className="text-amber-700">Cannot Delete</span>
          </>
        ) : (
          <>
          <Trash2 className="h-5 w-5 text-red-500" />
          <span>Are you sure?</span>
          </>
        )}
        </AlertDialogTitle>
        <AlertDialogDescription className="text-gray-600 mt-2">
        {associationError ?
          "This item cannot be deleted due to existing associations:" :
          `This action will delete this ${formattedType}. ${tooltipText || `You can restore it later from the deleted ${type} section.`}`
        }
        </AlertDialogDescription>
        {renderAssociationDetails()}
      </AlertDialogHeader>
      
      <AlertDialogFooter className="mt-4 gap-2 flex-col sm:flex-row">
        <AlertDialogCancel 
        disabled={loading}
        className="mt-0 border-gray-200 hover:bg-gray-50 hover:text-gray-800 transition-all duration-200"
        >
        {associationError ? "Close" : "Cancel"}
        </AlertDialogCancel>
        
        {!associationError && (
        <AlertDialogAction
          onClick={handleDelete}
          disabled={loading}
          className="bg-red-600 hover:bg-red-700 hover:scale-105 active:scale-95 text-white flex items-center justify-center gap-2 transition-all duration-200 shadow-md"
        >
          {loading ? (
          <>
            <span>Deleting</span>
            <span className="flex gap-[2px]">
            <span className="animate-bounce">.</span>
            <span className="animate-bounce" style={{ animationDelay: "0.2s" }}>.</span>
            <span className="animate-bounce" style={{ animationDelay: "0.4s" }}>.</span>
            </span>
            <Loader2 className="h-4 w-4 animate-spin ml-1" />
          </>
          ) : (
          <>
            <Trash className="h-4 w-4" />
            Confirm Delete
          </>
          )}
        </AlertDialogAction>
        )}
      </AlertDialogFooter>
      </AlertDialogContent>
      
      <Toaster
      position="top-right"
      toastOptions={{
        className: "bg-white text-red-500 shadow-lg rounded-lg",
        style: {
        borderRadius: "12px",
        padding: "14px 18px",
        fontSize: "14px",
        },
        duration: 4000,
      }}
      />
    </AlertDialog>
  );
};

export default DeleteAlertDialog;
