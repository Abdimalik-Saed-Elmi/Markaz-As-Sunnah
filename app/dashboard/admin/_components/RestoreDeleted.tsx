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
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/config";
import { useQueryClient } from "@tanstack/react-query";

const RestoreAlertDialog = ({ id, type }: { id: string; type: string }) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    setLoading(true);
    try {
      if (type === "users") {
        await axios.patch(`${API}/admin/users/deleted/${id}`, { isDeleted: false });
        queryClient.invalidateQueries({ queryKey: [`deletedUsers`] });
      } else if (type === "countries") {
        await axios.patch(`${API}/admin/countries/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedCountries`] });
      } else if (type === "customers") {
        await axios.patch(`${API}/admin/customers/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedCustomers`] });
      } else if (type === "cities") {
        await axios.patch(`${API}/admin/cities/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedCities`] });
      } else if (type === "ports") {
        await axios.patch(`${API}/admin/ports/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedPorts`] });
      } else if (type === "employees") {
        await axios.patch(`${API}/admin/employees/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedEmployees`] });
      } else if (type === "vessels") {
        await axios.patch(`${API}/admin/vessels/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedVessels`] });
      } else if (type === "voyages") {
        await axios.patch(`${API}/admin/voyages/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedVoyages`] }); 
      } else if (type === "invoices") {
        await axios.patch(`${API}/admin/invoices/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedInvoices`] });
      } else if (type === "payments") {
        await axios.patch(`${API}/admin/payment/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedPayments`] });
      } else if (type === "expenses") {
        await axios.patch(`${API}/admin/expenses/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedExpenses`] });
      } else if (type === "shareholders") {
        await axios.patch(`${API}/admin/shareholders/deleted/${id}`, {isDeleted: false});
        queryClient.invalidateQueries({ queryKey: [`deletedShareholders`] });
      }
  
      router.refresh();
      toast.success(`${type.charAt(0).toUpperCase() + type.endsWith('ies') ? type.slice(0, -3) + 'y' : type.slice(0, -1)} restored successfully!`);
    } catch (error: any) {
      console.error("Error during restoration:", error);
      const errorMessage = error?.response?.data?.error || "Something went wrong";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
     <AlertDialogTrigger asChild>
  <span>
    {loading ? (
      <Button variant="ghost" className="bg-emerald-600 text-white hover:bg-emerald-700" disabled>
        Restore
        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
      </Button>
    ) : (
      <Button 
        variant="ghost" 
        className="bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 transition-all"
      >
        Restore
      </Button>
    )}
  </span>
</AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
            This action will restore this {type.endsWith('ies') ? type.slice(0, -3) + 'y' : type.slice(0, -1)} back to active status.
            </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleRestore}>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default RestoreAlertDialog;
