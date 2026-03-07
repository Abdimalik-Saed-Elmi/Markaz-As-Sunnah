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

type ListProps = { branchId?: string | null };

export default function List({ branchId }: ListProps) {
  const institutionSlug = useInstitutionSlug();
  const { data, isError, isLoading } = useQuery({
    queryKey: ["student", branchId ?? "default"],
    queryFn: async () => {
      const url = branchId ? `${API}/admin/student?branchId=${encodeURIComponent(branchId)}` : `${API}/admin/student`;
      const res = await axios.get(url);
      const raw = res.data;
      const list = Array.isArray(raw) ? raw : raw?.data ?? raw?.students ?? [];
      return Array.isArray(list) ? list : [];
    },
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
          <BilingualText {...t.sidebar.students} as="span" />
        </h1>
        <div className="flex gap-2">
          <Link href={pathForAdminInstitution(institutionSlug, "/student/add")}>
            <Button variant={"default"}>
              <BilingualText {...t.pages.addStudent} as="span" />
            </Button>
          </Link>
        </div>
      </div>

      <DataTable columns={columns} data={data ?? []} search={'firstName'} />
    </div>
  );
}
