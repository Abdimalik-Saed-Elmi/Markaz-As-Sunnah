"use client";
import { DataTable } from "@/components/ui/dataTable";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { columns } from "./columns";
import { API } from "@/lib/config";
import Loading from "@/app/loading";

export default function List() {

  const { data, isError, isLoading } = useQuery({
    queryKey: ["deletedAdmin"],
    queryFn: () =>
      axios.get(`${API}/admin/admin/deleted`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />
  }

  if (isError) {
    return <div>Error loading data</div>;
  }

  return (
    <div className="my-4 space-y-4 sm:p-6 lg:p-2">
      <div className="flex justify-between">
        <h1 className="font-bold text-2xl">Deleted Admin</h1>
      </div>
      <DataTable columns={columns} data={data} search={'name'} />
    </div>
  )
}
