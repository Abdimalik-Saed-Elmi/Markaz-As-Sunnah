"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Users, Building2, User, Calendar, DollarSign, Phone, Mail } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface Sponsor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address?: string;
  organization?: string;
  sponsorType: "INDIVIDUAL" | "ORGANIZATION" | "GOVERNMENT" | "RELIGIOUS";
  maxStudents?: number;
  monthlyBudget?: number;
  totalBudget?: number;
  notes?: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "TERMINATED";
  sponsorStudents: Array<{
    student: {
      id: string;
      firstName: string;
      lastName: string;
      studentId: string;
    };
  }>;
  _count: {
    sponsorStudents: number;
  };
  createdAt: string;
}

export default function SponsorPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sponsorTypeFilter, setSponsorTypeFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  // Fetch sponsors
  const { data: sponsorsData, isLoading, refetch } = useQuery({
    queryKey: ["sponsors", search, statusFilter, sponsorTypeFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });

      if (search) params.append("search", search);
      if (statusFilter && statusFilter !== "all") params.append("status", statusFilter);
      if (sponsorTypeFilter && sponsorTypeFilter !== "all") params.append("sponsorType", sponsorTypeFilter);

      const response = await axios.get(`${API}/admin/sponsor?${params}`);
      return response.data;
    },
  });

  const sponsors = sponsorsData?.data || [];
  const pagination = sponsorsData?.pagination;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "INACTIVE":
        return "bg-gray-100 text-gray-800";
      case "SUSPENDED":
        return "bg-yellow-100 text-yellow-800";
      case "TERMINATED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSponsorTypeColor = (type: string) => {
    switch (type) {
      case "INDIVIDUAL":
        return "bg-blue-100 text-blue-800";
      case "ORGANIZATION":
        return "bg-purple-100 text-purple-800";
      case "GOVERNMENT":
        return "bg-orange-100 text-orange-800";
      case "RELIGIOUS":
        return "bg-indigo-100 text-indigo-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSponsorTypeIcon = (type: string) => {
    switch (type) {
      case "INDIVIDUAL":
        return <User className="w-4 h-4" />;
      case "ORGANIZATION":
        return <Building2 className="w-4 h-4" />;
      case "GOVERNMENT":
        return <Building2 className="w-4 h-4" />;
      case "RELIGIOUS":
        return <Building2 className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sponsor Management</h1>
          <p className="text-gray-600 mt-2">Manage sponsors and their student assignments</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/admin/sponsor/assignments">
            <Button variant="outline" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              View Assignments
            </Button>
          </Link>
          <Link href="/dashboard/admin/sponsor/add">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Sponsor
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search sponsors..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="SUSPENDED">Suspended</SelectItem>
                  <SelectItem value="TERMINATED">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sponsor Type
              </label>
              <Select value={sponsorTypeFilter} onValueChange={setSponsorTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                  <SelectItem value="ORGANIZATION">Organization</SelectItem>
                  <SelectItem value="GOVERNMENT">Government</SelectItem>
                  <SelectItem value="RELIGIOUS">Religious</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setSponsorTypeFilter("all");
                  setPage(1);
                }}
                variant="outline"
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sponsors List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : sponsors.length > 0 ? (
          sponsors.map((sponsor: Sponsor) => (
            <Card key={sponsor.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    {getSponsorTypeIcon(sponsor.sponsorType)}
                    <CardTitle className="text-lg">
                      {sponsor.firstName} {sponsor.lastName}
                    </CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Badge className={getStatusColor(sponsor.status)}>
                      {sponsor.status}
                    </Badge>
                    <Badge className={getSponsorTypeColor(sponsor.sponsorType)}>
                      {sponsor.sponsorType}
                    </Badge>
                  </div>
                </div>
                {sponsor.organization && (
                  <p className="text-sm text-gray-600">{sponsor.organization}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span>{sponsor.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{sponsor.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>
                    {sponsor._count.sponsorStudents} student(s) sponsored
                    {sponsor.maxStudents && ` / ${sponsor.maxStudents} max`}
                  </span>
                </div>
                {sponsor.monthlyBudget && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    <span>${sponsor.monthlyBudget}/month budget</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(sponsor.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Link href={`/dashboard/admin/sponsor/${sponsor.id}`}>
                    <Button variant="outline" size="sm" className="flex-1">
                      View Details
                    </Button>
                  </Link>
                  <Link href={`/dashboard/admin/sponsor/${sponsor.id}/edit`}>
                    <Button size="sm" className="flex-1">
                      Edit
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sponsors found</h3>
            <p className="text-gray-600 mb-4">
              {search || (statusFilter !== "all") || (sponsorTypeFilter !== "all")
                ? "Try adjusting your filters"
                : "Get started by adding your first sponsor"}
            </p>
            <Link href="/dashboard/admin/sponsor/add">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Sponsor
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-600">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(page + 1)}
            disabled={page === pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
} 