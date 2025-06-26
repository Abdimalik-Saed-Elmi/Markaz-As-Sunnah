"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, ArrowLeft, CheckCircle2, XCircle, Download } from "lucide-react";
import axios from "axios";
import { API } from "@/lib/config";
import toast from "react-hot-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";

interface TeacherData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  phone: string;
  email: string;
  employmentType: string;
  hireDate: string;
  isValid: boolean;
  errors?: string[];
}

export default function ImportTeachersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [teachers, setTeachers] = useState<TeacherData[]>([]);
  const [progress, setProgress] = useState({ total: 0, processed: 0 });
  const queryClient = useQueryClient();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(`${API}/admin/teacher/import/preview`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setTeachers(response.data.teachers);
      toast.success("File uploaded successfully. Please review the data before submitting.");
      queryClient.invalidateQueries({ queryKey: ["teacher"] });
    } catch (error: any) {
      console.error("Error uploading file:", error);
      toast.error(error.response?.data?.error || "Error uploading file");
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/teacher/import/submit`, { teachers });
      setProgress({
        total: teachers.length,
        processed: response.data.processed,
      });
      toast.success("Teachers imported successfully!");
      router.push("/dashboard/admin/teacher");
    } catch (error: any) {
      console.error("Error submitting teachers:", error);
      toast.error(error.response?.data?.error || "Error submitting teachers");
    } finally {
      setLoading(false);
    }
  };

  const updateTeacher = (index: number, field: keyof TeacherData, value: string) => {
    const updatedTeachers = [...teachers];
    updatedTeachers[index] = {
      ...updatedTeachers[index],
      [field]: value,
    };
    setTeachers(updatedTeachers);
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch(`${API}/admin/teacher/import/template`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'somali_teachers_template.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading template:', error);
      toast.error('Error downloading template');
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 flex justify-between items-center">
        <button
          onClick={() => router.back()}
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <ArrowLeft className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300 ease-out" />
          <span className="font-semibold">Back</span>
        </button>

        <Button
          onClick={downloadTemplate}
          variant="outline"
          className="flex items-center space-x-2 bg-white hover:bg-gray-50"
        >
          <Download className="h-4 w-4" />
          <span>Download Template</span>
        </Button>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Import Teachers from Excel</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive ? "border-green-500 bg-green-50" : "border-gray-300 hover:border-green-500"
              }`}
          >
            <input {...getInputProps()} />
            {uploading ? (
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                <p className="text-gray-600">Uploading file...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                <Upload className="h-8 w-8 text-gray-400" />
                <p className="text-gray-600">
                  {isDragActive
                    ? "Drop the Excel file here"
                    : "Drag and drop an Excel file here, or click to select"}
                </p>
                <p className="text-sm text-gray-500">Supported formats: .xlsx, .xls</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {teachers.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold">Preview Data</CardTitle>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  "Import Teachers"
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>First Name</TableHead>
                    <TableHead>Last Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Employment Type</TableHead>
                    <TableHead>Date of Birth</TableHead>
                    <TableHead>Hire Date</TableHead>
                    <TableHead>Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teachers.map((teacher, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {teacher.isValid ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Input
                          value={teacher.firstName}
                          onChange={(e) => updateTeacher(index, "firstName", e.target.value)}
                          className={!teacher.isValid ? "border-red-500" : ""}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={teacher.lastName}
                          onChange={(e) => updateTeacher(index, "lastName", e.target.value)}
                          className={!teacher.isValid ? "border-red-500" : ""}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={teacher.email}
                          onChange={(e) => updateTeacher(index, "email", e.target.value)}
                          className={!teacher.isValid ? "border-red-500" : ""}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={teacher.phone}
                          onChange={(e) => updateTeacher(index, "phone", e.target.value)}
                          className={!teacher.isValid ? "border-red-500" : ""}
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={teacher.gender}
                          onValueChange={(value) => updateTeacher(index, "gender", value)}
                        >
                          <SelectTrigger className={!teacher.isValid ? "border-red-500" : ""}>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={teacher.employmentType}
                          onValueChange={(value) => updateTeacher(index, "employmentType", value)}
                        >
                          <SelectTrigger className={!teacher.isValid ? "border-red-500" : ""}>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fullTime">Full Time</SelectItem>
                            <SelectItem value="partTime">Part Time</SelectItem>
                            <SelectItem value="contract">Contract</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          value={teacher.dateOfBirth}
                          onChange={(e) => updateTeacher(index, "dateOfBirth", e.target.value)}
                          className={!teacher.isValid ? "border-red-500" : ""}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          value={teacher.hireDate}
                          onChange={(e) => updateTeacher(index, "hireDate", e.target.value)}
                          className={!teacher.isValid ? "border-red-500" : ""}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={teacher.address}
                          onChange={(e) => updateTeacher(index, "address", e.target.value)}
                          className={!teacher.isValid ? "border-red-500" : ""}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <Card className="w-96">
            <CardContent className="pt-6">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
                <h3 className="text-lg font-semibold mb-2">Importing Teachers</h3>
                <p className="text-gray-600">
                  Processed {progress.processed} of {progress.total} teachers
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
                  <div
                    className="bg-green-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${(progress.processed / progress.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
} 