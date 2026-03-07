"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";
import { Plus, FileSpreadsheet } from "lucide-react";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

export default function List() {
  const institutionSlug = useInstitutionSlug();
  const { data: periods, isLoading } = useQuery({
    queryKey: ["academic-periods"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/academic/period`);
      return response.data;
    }
  });

  if (isLoading) return <Loading />;

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-blue-50/30 ">
      <div className=" mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Academic Periods</h2>
            <p className="text-gray-600 mt-1">Manage your school's academic periods, terms, and years</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href={pathForAdminInstitution(institutionSlug, "/academic/period/add")}>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white flex gap-2 items-center">
                <Plus className="h-4 w-4" />
                <span>Add New Period</span>
              </Button>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl  border-gray-100">
          {periods?.length > 0 ? (
            <DataTable columns={columns} data={periods} search={'name'} />
          ) : (
            <div className="text-center py-16 px-4">
              <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <FileSpreadsheet className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No academic periods found</h3>
              <p className="text-gray-500 max-w-md mx-auto mb-6">
                Get started by creating your first academic period to organize terms and school years.
              </p>
              <Link href={pathForAdminInstitution(institutionSlug, "/academic/period/add")}>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Create Academic Period
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}