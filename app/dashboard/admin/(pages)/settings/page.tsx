"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import toast from "react-hot-toast";

export default function SystemSettingsPage() {
  const queryClient = useQueryClient();
  const [feesEnabled, setFeesEnabled] = useState(false);
  const [educationMode, setEducationMode] = useState<"FREE" | "PAID">("FREE");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: async () => {
      const res = await axios.get(`${API}/admin/settings`);
      return res.data;
    },
  });

  React.useEffect(() => {
    if (data?.data) {
      setFeesEnabled(data.data.feesEnabled ?? false);
      setEducationMode(data.data.educationMode ?? "FREE");
    }
  }, [data?.data]);

  const mutation = useMutation({
    mutationFn: async (payload: { educationMode?: string; feesEnabled?: boolean }) => {
      const res = await axios.put(`${API}/admin/settings`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
      toast.success("Settings saved.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || "Failed to save settings.");
    },
  });

  const handleSave = () => {
    mutation.mutate({ educationMode, feesEnabled });
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
        <p className="text-gray-600 mt-2">Education mode and fee management</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Education &amp; Fees</CardTitle>
          <CardDescription>
            When education is FREE, fee and invoice pages are disabled and donors support the institution via donations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label>Education mode</Label>
            <Select
              value={educationMode}
              onValueChange={(v: "FREE" | "PAID") => setEducationMode(v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FREE">FREE</SelectItem>
                <SelectItem value="PAID">PAID</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Fees enabled</Label>
              <p className="text-sm text-gray-500">Allow fee and invoice management</p>
            </div>
            <Switch
              checked={feesEnabled}
              onCheckedChange={setFeesEnabled}
            />
          </div>
          <Button onClick={handleSave} disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : "Save settings"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
