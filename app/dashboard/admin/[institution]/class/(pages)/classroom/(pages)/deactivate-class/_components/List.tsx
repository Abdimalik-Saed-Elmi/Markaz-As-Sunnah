"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";

export default function List() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ["inactivate-classroom"],
    queryFn: () => axios.get(`${API}/admin/class/classroom/inactive`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <div>Error loading data</div>;
  }

  const raw = data ?? null;
  const list = Array.isArray(raw) ? raw : raw?.data ?? [];
  const tableData = Array.isArray(list) ? list : [];

  return (
    <div className="my-4 space-y-4 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">Inactive Classrooms</h1>
        <div className="flex gap-2">
          
        </div>
      </div>

      <DataTable columns={columns} data={tableData} search={'name'} />
    </div>
  );
}
