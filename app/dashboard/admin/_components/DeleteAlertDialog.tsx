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
import { toast } from "sonner";
import { Loader2, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/config";
import { useQueryClient } from "@tanstack/react-query";

const DeleteAlertDialog = ({ id, type }: { id: string; type: string }) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  // Format type to singular form
  const formatType = (type: string) => {
    if (type.endsWith("ies")) return type.slice(0, -3) + "y"; // e.g. "companies" → "company"
    return type.slice(0, -1); // e.g. "employees" → "employee"
  };

  const formattedType = formatType(type);
  const capitalizedFormattedType =
    formattedType.charAt(0).toUpperCase() + formattedType.slice(1);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await axios.delete(`${API}/admin/${type}/${id}`);
      queryClient.invalidateQueries({ queryKey: [type] });

      router.refresh();
      toast.success(`${capitalizedFormattedType} deleted successfully!`);
    } catch (error: any) {
      console.error("Error during deletion:", error);
      const errorMessage = error?.response?.data?.error || "Something went wrong";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button 
          variant="destructive"
          className="flex items-center gap-2 px-4 py-2 text-white bg-red-600 hover:bg-red-700 transition-all duration-200"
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
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action will delete this {formattedType}. You can restore it later from the deleted {type} section.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleDelete}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 transition-all"
          >
            {loading ? (
              <>
                Deleting...
                <Loader2 className="h-5 w-5 animate-spin" />
              </>
            ) : (
              "Confirm"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteAlertDialog;
