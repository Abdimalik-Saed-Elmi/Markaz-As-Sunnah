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
    queryKey: ["student-classroom"],
    queryFn: () => axios.get(`${API}/admin/student/student-classroom`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }
  console.log('data', data);

  if (isError) {
    return <div>Error loading data</div>;
  }

  return (
    <div className="my-4 space-y-4 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">student classroom</h1>
        <div className="flex gap-2">
          <Link href={pathForAdminInstitution(institutionSlug, "/student/student-classroom/assign")}>
            <Button variant={"default"}>Add student classroom</Button>
          </Link>
        </div>
      </div>

      <DataTable columns={columns} data={data} search={'name'} />
    </div>
  );
}
