"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, DollarSign, Calendar, User, Gift } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function DonationsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["donations", page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString(), limit: "10" });
      const res = await axios.get(`${API}/admin/donations?${params}`);
      return res.data;
    },
  });

  const donations = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Donations</h1>
          <p className="text-gray-600 mt-2">Record and manage donor contributions</p>
        </div>
        <Link href="/dashboard/admin/donations/add">
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Donation
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Donations</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : donations.length === 0 ? (
            <div className="text-center py-12">
              <Gift className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No donations yet</h3>
              <p className="text-gray-600 mb-4">Record a donation from a donor (sponsor).</p>
              <Link href="/dashboard/admin/donations/add">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Donation
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {donations.map((d: any) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-full bg-green-100">
                      <DollarSign className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {d.sponsor?.firstName} {d.sponsor?.lastName}
                        {d.sponsor?.organization && ` (${d.sponsor.organization})`}
                      </p>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(d.donatedAt), "PP")}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold">
                      {d.currency || "USD"} {Number(d.amount).toLocaleString()}
                    </p>
                    {d.allocations?.length > 0 && (
                      <p className="text-xs text-gray-500">
                        Allocated to {d.allocations.length} unit(s)
                      </p>
                    )}
                  </div>
                  <Link href={`/dashboard/admin/donations/${d.id}`}>
                    <Button variant="outline" size="sm">
                      View / Allocate
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center text-sm text-gray-600">
                Page {page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
