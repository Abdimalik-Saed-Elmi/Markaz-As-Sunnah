"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { API } from "@/lib/config";
import Loading from "@/app/loading";
import Link from "next/link";
import { DataTable } from "@/components/ui/dataTable";
import { columns } from "./columns";

export default function ExamList() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ["teacher-exams"],
    queryFn: () => axios.get(`${API}/teacher/exam`).then((res) => res.data),
    staleTime: 60 * 1000,
    retry: 3,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <div>Error loading data</div>;
  }

  console.log('Exam data:', data);
  
  // Debug: Check for missing academicPeriod in the data
  if (data && Array.isArray(data)) {
    data.forEach((exam, index) => {
      if (!exam.academicPeriod) {
        console.warn(`Missing academicPeriod at index ${index}:`, exam);
      }
      if (!exam.examType) {
        console.warn(`Missing examType at index ${index}:`, exam);
      }
    });
  }

  return (
    <div className="my-4 space-y-4 sm:p-6 lg:p-2">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-2xl">My Exams</h1>
        <div className="flex gap-2">
          <Link href={"/dashboard/teacher/exam/grading"}>
            <Button variant={"default"}>Grade Exams</Button>
          </Link>
        </div>
      </div>

      <DataTable columns={columns} data={data || []} search={'name'} />
    </div>
  );
} 