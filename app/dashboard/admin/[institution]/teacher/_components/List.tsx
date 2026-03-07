"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";
import { BilingualText } from "@/app/dashboard/_components/BilingualText";
import { t } from "@/lib/i18n/bilingual";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

export default function List() {
  const institutionSlug = useInstitutionSlug();
  const { data, isError, isLoading } = useQuery({
    queryKey: ["teacher"],
    queryFn: () => axios.get(`${API}/admin/teacher`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="my-4 p-4">
        <BilingualText {...t.common.errorLoading} as="div" />
      </div>
    );
  }

  return (
    <div className="my-4 space-y-4 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">
          <BilingualText {...t.sidebar.teachers} as="span" />
        </h1>
        <div className="flex gap-2">
          <Link href={pathForAdminInstitution(institutionSlug, "/teacher/add")}>
            <Button variant={"default"}>
              <BilingualText {...t.pages.addTeacher} as="span" />
            </Button>
          </Link>
        </div>
      </div>

      <DataTable columns={columns} data={data} search={'name'} />
    </div>
  );
}
