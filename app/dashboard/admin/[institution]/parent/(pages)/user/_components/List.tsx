"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

export default function List() {
  const institutionSlug = useInstitutionSlug();
  const { data, isError, isLoading } = useQuery({
    queryKey: ["parent"],
    queryFn: () => axios.get(`${API}/admin/parent/user`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <div>Error loading data</div>;
  }
  console.log('data', data);

  // Debug: Check for invalid dates in the data
  if (data && Array.isArray(data)) {
    data.forEach((user, index) => {
      if (user.parent) {
        const parent = user.parent;
        if (parent.dateOfBirth && isNaN(new Date(parent.dateOfBirth).getTime())) {
          console.warn(`Invalid dateOfBirth at index ${index}:`, parent.dateOfBirth);
        }
        if (parent.hireDate && isNaN(new Date(parent.hireDate).getTime())) {
          console.warn(`Invalid hireDate at index ${index}:`, parent.hireDate);
        }
      }
    });
  }

  return (
    <div className="my-4 space-y-4 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">parent</h1>
        <div className="flex gap-2">
          <Link href={pathForAdminInstitution(institutionSlug, "/parent/user/add")}>
            <Button variant={"default"}>Create User for parent</Button>
          </Link>
        </div>
      </div>

      <DataTable columns={columns} data={data || []} search={'name'} />
    </div>
  );
}
