"use client";

import { format } from "date-fns";
import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Calendar, 
  School, 
  BookOpen, 
  FileText, 
  DollarSign, 
  FileSpreadsheet,
  Users,
  GraduationCap,
  Receipt
} from "lucide-react";
import { useRouter } from "next/navigation";

const AcademicPeriodProfile = ({ period }: { period: any }) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Format dates properly
  const formatDate = (date: string | null | undefined) => {
    if (!date) return "Not set";
    return format(new Date(date), "MMMM d, yyyy");
  };

  // Count summaries for overview
  const classroomCount = period.classroom?.length || 0;
  const examCount = period.exam?.length || 0;
  const feeCount = period.fees?.length || 0;
  const invoiceCount = period.Invoice?.length || 0;

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-blue-50/30 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header with navigation */}
        <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <button
            onClick={() => router.back()}
            className="group flex items-center space-x-2 w-fit text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none"
          >
            <ArrowLeft className="h-5 w-5 transform group-hover:-translate-x-1 transition-transform duration-300 ease-out" />
            <span className="font-medium">Back</span>
          </button>
          
          <div className="flex gap-3">
            <Link href={`/dashboard/admin/academic/period/edit/${period.id}`}>
              <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                Edit Period
              </Button>
            </Link>
          </div>
        </div>

        {/* Period Banner */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-xl shadow-xl overflow-hidden">
          <div className="p-8 md:p-10">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="p-4 bg-white/20 backdrop-blur-lg rounded-xl">
                <Calendar className="h-10 w-10" />
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-bold">{period.name}</h1>
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge className="bg-white/25 text-white backdrop-blur-lg px-3 py-1.5">{period.academicYear}</Badge>
                  <Badge className="bg-white/25 text-white backdrop-blur-lg px-3 py-1.5">{period.term}</Badge>
                  <Badge className={`
                    ${period.status === "active" ? "bg-green-500" :
                      period.status === "upcoming" ? "bg-amber-500" :
                      period.status === "completed" ? "bg-blue-500" :
                      "bg-gray-500"}
                    text-white px-3 py-1.5
                  `}>
                    {period.status || "Unknown Status"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="bg-white/15 backdrop-blur-lg rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <School className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-80">Classrooms</p>
                    <p className="text-xl font-bold">{classroomCount}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/15 backdrop-blur-lg rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-80">Exams</p>
                    <p className="text-xl font-bold">{examCount}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/15 backdrop-blur-lg rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-80">Fee Records</p>
                    <p className="text-xl font-bold">{feeCount}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/15 backdrop-blur-lg rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Receipt className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-80">Invoices</p>
                    <p className="text-xl font-bold">{invoiceCount}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 border-0 shadow-lg h-fit bg-white/80 backdrop-blur-md">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg font-medium">Period Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Academic Year</p>
                    <p className="font-medium">{period.academicYear}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Term</p>
                    <p className="font-medium">{period.term}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Start Date</p>
                  <p className="font-medium">{formatDate(period.startDate)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">End Date</p>
                  <p className="font-medium">{formatDate(period.endDate)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <Badge className={`mt-1 
                    ${period.status === "active" ? "bg-green-100 text-green-800" :
                      period.status === "upcoming" ? "bg-amber-100 text-amber-800" :
                      period.status === "completed" ? "bg-blue-100 text-blue-800" :
                      "bg-gray-100 text-gray-800"}
                  `}>
                    {period.status || "Unknown"}
                  </Badge>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Created At</p>
                  <p className="font-medium">{format(new Date(period.createdAt), "MMM dd, yyyy")}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 border-0 shadow-lg bg-white/80 backdrop-blur-md">
            <CardContent className="p-0">
              <Tabs defaultValue="classrooms" className="w-full">
                <TabsList className="w-full grid grid-cols-4 rounded-none">
                  <TabsTrigger value="classrooms">Classrooms</TabsTrigger>
                  <TabsTrigger value="exams">Exams</TabsTrigger>
                  <TabsTrigger value="fees">Fees</TabsTrigger>
                  <TabsTrigger value="invoices">Invoices</TabsTrigger>
                </TabsList>

                <TabsContent value="classrooms" className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <School className="h-5 w-5 text-indigo-600" />
                    <span>Classrooms</span>
                  </h3>
                  
                  {period.classroom && period.classroom.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {period.classroom.map((classroom: any) => (
                        <Link 
                          href={`/dashboard/admin/classroom/profile/${classroom.id}`} 
                          key={classroom.id}
                          className="block"
                        >
                          <div className="border rounded-lg p-4 hover:bg-indigo-50 hover:border-indigo-200 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-indigo-100 rounded-lg">
                                <Users className="h-5 w-5 text-indigo-600" />
                              </div>
                              <div>
                                <p className="font-medium text-indigo-600">{classroom.className || "Unnamed Class"}</p>
                                <p className="text-sm text-gray-500">{classroom.grade?.gradeName || "No Branch"}</p>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                              <Badge className="bg-blue-100 text-blue-800">
                                {classroom.classroomSubjects?.length || 0} Subjects
                              </Badge>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <School className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-gray-500">No classrooms assigned to this academic period.</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="exams" className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-indigo-600" />
                    <span>Exams</span>
                  </h3>
                  
                  {period.exam && period.exam.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                      {period.exam.map((exam: any) => (
                        <Link 
                          href={`/dashboard/admin/academic/exam/profile/${exam.id}`} 
                          key={exam.id}
                          className="block"
                        >
                          <div className="border rounded-lg p-4 hover:bg-indigo-50 hover:border-indigo-200 transition-all">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-100 rounded-lg">
                                  <FileText className="h-5 w-5 text-indigo-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-indigo-600">{exam.name}</p>
                                  <p className="text-sm text-gray-500">{exam.examType?.name || "No Type"}</p>
                                </div>
                              </div>
                              <Badge className={`
                                ${exam.status === "UPCOMING" ? "bg-amber-100 text-amber-800" :
                                  exam.status === "ONGOING" ? "bg-green-100 text-green-800" :
                                  exam.status === "COMPLETED" ? "bg-blue-100 text-blue-800" :
                                  "bg-gray-100 text-gray-800"}
                              `}>
                                {exam.status || "Unknown"}
                              </Badge>
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                              <Badge variant="outline">
                                {exam.startDate ? format(new Date(exam.startDate), "MMM dd") : "No date"} - 
                                {exam.endDate ? format(new Date(exam.endDate), "MMM dd, yyyy") : "No date"}
                              </Badge>
                              <Badge className="bg-blue-100 text-blue-800">
                                {exam.examClassrooms?.length || 0} Classes
                              </Badge>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <FileText className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-gray-500">No exams scheduled for this academic period.</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="fees" className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-indigo-600" />
                    <span>Fee Records</span>
                  </h3>
                  
                  {period.fees && period.fees.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                          <tr className="bg-gray-50/50">
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Student</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Category</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {period.fees.map((fee: any) => (
                            <tr key={fee.id} className="hover:bg-indigo-50/50">
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                                    <GraduationCap className="h-4 w-4 text-gray-600" />
                                  </div>
                                  <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-900">
                                      {fee.student ? `${fee.student.firstName} ${fee.student.lastName}` : "Unknown Student"}
                                    </p>
                                    <p className="text-xs text-gray-500">{fee.student?.studentId || "No ID"}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="text-sm text-indigo-600 font-medium">
                                  {fee.category?.name || "Uncategorized"}
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  ${fee.amount?.toFixed(2) || '0.00'}
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <Badge className={`
                                  ${fee.status === "PAID" ? "bg-green-100 text-green-800" :
                                    fee.status === "UNPAID" ? "bg-red-100 text-red-800" :
                                    fee.status === "PARTIAL" ? "bg-amber-100 text-amber-800" :
                                    "bg-gray-100 text-gray-800"}
                                `}>
                                  {fee.status || "Unknown"}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <DollarSign className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-gray-500">No fee records for this academic period.</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="invoices" className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-indigo-600" />
                    <span>Invoices</span>
                  </h3>
                  
                  {period.Invoice && period.Invoice.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                          <tr className="bg-gray-50/50">
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Invoice #</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Student</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {period.Invoice.map((invoice: any) => (
                            <tr key={invoice.id} className="hover:bg-indigo-50/50">
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="text-sm font-medium text-indigo-600">
                                  {invoice.invoiceNumber || "N/A"}
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                                    <GraduationCap className="h-4 w-4 text-gray-600" />
                                  </div>
                                  <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-900">
                                      {invoice.student ? `${invoice.student.firstName} ${invoice.student.lastName}` : "Unknown Student"}
                                    </p>
                                    <p className="text-xs text-gray-500">{invoice.student?.studentId || "No ID"}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  ${invoice.totalAmount?.toFixed(2) || '0.00'}
                                </div>
                                {invoice.paidAmount && (
                                  <div className="text-xs text-gray-500">
                                    Paid: ${invoice.paidAmount.toFixed(2)}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                {invoice.dueDate ? (
                                  <span className="text-sm">{format(new Date(invoice.dueDate), "MMM dd, yyyy")}</span>
                                ) : (
                                  <span className="text-sm text-gray-400">Not set</span>
                                )}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <Badge className={`
                                  ${invoice.status === "PAID" ? "bg-green-100 text-green-800" :
                                    invoice.status === "UNPAID" ? "bg-red-100 text-red-800" :
                                    invoice.status === "PARTIAL" ? "bg-amber-100 text-amber-800" :
                                    invoice.status === "OVERDUE" ? "bg-orange-100 text-orange-800" :
                                    invoice.status === "CANCELLED" ? "bg-gray-100 text-gray-800" :
                                    "bg-gray-100 text-gray-800"}
                                `}>
                                  {invoice.status || "Unknown"}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <Receipt className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-gray-500">No invoices for this academic period.</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AcademicPeriodProfile;