"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./Columns";
import { Plus } from "lucide-react";

export default function CategoryList() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ["fee-categories"],
    queryFn: () => axios.get(`${API}/admin/finance/category`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  console.log('data', data)
  if (isError) {
    return <div className="p-4 text-red-500">Error loading fee categories</div>;
  }

  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Fee Categories</h1>
          <p className="text-gray-500">Manage the categories of fees charged to students</p>
        </div>
        <div>
          <Link href="/dashboard/admin/finance/category/add">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="mr-2 h-4 w-4" /> Add Category
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-md ">
        <DataTable columns={columns} data={data} search={'name'} />
      </div>
    </div>
  );
}