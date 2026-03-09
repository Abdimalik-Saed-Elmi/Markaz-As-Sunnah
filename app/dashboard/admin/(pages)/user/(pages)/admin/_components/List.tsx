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
  const { data, isError, isLoading, error } = useQuery({
    queryKey: ["admin"],
    queryFn: async () => {
      const res = await axios.get(`${API}/admin/users/admin`);
      const data = res.data;
      if (!Array.isArray(data)) {
        throw new Error(data?.error ?? "Invalid response");
      }
      return data;
    },
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    const message =
      error && typeof error === "object" && "message" in error
        ? String((error as { message?: string }).message)
        : "Error loading data";
    return (
      <div className="my-4 p-4 text-destructive bg-destructive/10 rounded-md">
        {message}
      </div>
    );
  }

  return (
    <div className="my-4 space-y-4 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">Admin</h1>
        <div className="flex gap-2">
          <Link href={"/dashboard/admin/user/admin/add"}>
            <Button variant={"default"}>Add Admin</Button>
          </Link>
        </div>
      </div>

      <DataTable columns={columns} data={data} search={'name'} />
    </div>
  );
}
