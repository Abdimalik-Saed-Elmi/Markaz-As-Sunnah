"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import toast from "react-hot-toast";
import Link from "next/link";
import { format } from "date-fns";
import { DollarSign, User, Calendar } from "lucide-react";

export default function DonationDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const queryClient = useQueryClient();
  const [savingAllocations, setSavingAllocations] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["donation", id],
    queryFn: async () => {
      const res = await axios.get(`${API}/admin/donations/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const { data: unitsData } = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const res = await axios.get(`${API}/admin/units`);
      return res.data;
    },
  });

  const donation = data?.data;
  const units = unitsData?.data ?? [];

  const existingAllocations = donation?.allocations ?? [];
  const totalAllocated = existingAllocations.reduce((s: number, a: any) => s + a.amount, 0);
  const remaining = (donation?.amount ?? 0) - totalAllocated;

  const [allocationAmounts, setAllocationAmounts] = useState<Record<string, number>>({});

  React.useEffect(() => {
    if (!donation || !units.length) return;
    const initial: Record<string, number> = {};
    for (const u of units) {
      const a = existingAllocations.find((x: any) => x.unitId === u.id);
      initial[u.id] = a?.amount ?? 0;
    }
    setAllocationAmounts(initial);
  }, [donation?.id, units, JSON.stringify(existingAllocations)]);

  const handleSaveAllocations = async () => {
    const payload = Object.entries(allocationAmounts)
      .filter(([, amt]) => amt > 0)
      .map(([unitId, amount]) => ({ unitId, amount }));
    const sum = payload.reduce((s: number, item: { unitId: string; amount: number }) => s + item.amount, 0);
    if (sum > (donation?.amount ?? 0)) {
      toast.error("Total allocation cannot exceed donation amount.");
      return;
    }
    setSavingAllocations(true);
    try {
      await axios.post(`${API}/admin/donations/${id}/allocations`, { allocations: payload });
      toast.success("Allocations updated.");
      queryClient.invalidateQueries({ queryKey: ["donation", id] });
      queryClient.invalidateQueries({ queryKey: ["finance-summary"] });
      queryClient.invalidateQueries({ queryKey: ["donations-report"] });
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to save allocations.");
    } finally {
      setSavingAllocations(false);
    }
  };

  if (isLoading || !donation) {
    return (
      <div className="p-6">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <Link
          href="/dashboard/admin/donations"
          className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          ← Back to Donations
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Donation Details
          </CardTitle>
          <CardDescription>
            {donation.sponsor?.firstName} {donation.sponsor?.lastName} •{" "}
            {format(new Date(donation.donatedAt), "PP")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-2xl font-semibold">
            {donation.currency || "USD"} {Number(donation.amount).toLocaleString()}
          </p>
          {donation.method && <p className="text-sm text-gray-600">Method: {donation.method}</p>}
          {donation.reference && <p className="text-sm text-gray-600">Reference: {donation.reference}</p>}
          {donation.notes && <p className="text-sm text-gray-600">Notes: {donation.notes}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Allocate to Units</CardTitle>
          <CardDescription>
            Allocate this donation across QURAAN, SCHOOL, and UNIVERSITY. Total allocated:{" "}
            {totalAllocated.toLocaleString()}. Remaining: {remaining.toLocaleString()}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {units.map((u: any) => (
            <div key={u.id} className="flex items-center gap-4">
              <Label className="w-40">{u.name} ({u.unitType})</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={allocationAmounts[u.id] ?? 0}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setAllocationAmounts((prev) => ({ ...prev, [u.id]: val }));
                }}
              />
            </div>
          ))}
          <Button onClick={handleSaveAllocations} disabled={savingAllocations}>
            {savingAllocations ? "Saving..." : "Save Allocations"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
