"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { API } from "@/lib/config";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Upload, ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface GradeData {
  gradeName: string;
  isValid: boolean;
  errors: string[];
}

export default function ImportGradesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [grades, setGrades] = useState<GradeData[]>([]);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API}/admin/class/grade/import/preview`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to process file");
      }

      const data = await response.json();
      setGrades(data);
    } catch (error: any) {
      toast.error(error.message || "Error processing file");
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
    if (grades.length === 0) return;

    setLoading(true);
    setProgress(0);

    try {
      const response = await fetch(`${API}/admin/class/grade/import/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ grades }),
      });

      if (!response.ok) {
        throw new Error("Failed to import branches");
      }

      const result = await response.json();
      toast.success(`Successfully imported ${result.processed} branches`);
      router.push("/dashboard/admin/class/grade");
    } catch (error: any) {
      toast.error(error.message || "Error importing branches");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch(`${API}/admin/class/grade/import/template`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "grade_template.xlsx";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error("Error downloading template");
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 flex justify-between items-center">
        <Link
          href="/dashboard/admin/class/grade"
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <ArrowLeft className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300" />
          <span className="font-semibold">Back to branches</span>
        </Link>

        <Button
          onClick={downloadTemplate}
          variant="outline"
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <Download className="h-5 w-5 transform group-hover:scale-110 transition-transform duration-300" />
          <span className="font-semibold">Download Template</span>
        </Button>
      </div>

      <Card className="max-w-4xl mx-auto my-8 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
        <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
        <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
              <Upload className="h-7 w-7 text-white" />
            </div>
            <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
              Import Branches
            </CardTitle>
          </div>
          <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
            Upload an Excel file containing branch information
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-10 px-10">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? "border-indigo-500 bg-indigo-50"
                : "border-gray-300 hover:border-indigo-500 hover:bg-gray-50"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            {uploading ? (
              <div className="flex items-center justify-center space-x-2">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                <p className="text-gray-600">Processing file...</p>
              </div>
            ) : isDragActive ? (
              <p className="text-indigo-600">Drop the file here...</p>
            ) : (
              <div>
                <p className="text-gray-600 mb-2">
                  Drag and drop an Excel file here, or click to select
                </p>
                <p className="text-sm text-gray-500">
                  Supported formats: .xlsx, .xls
                </p>
              </div>
            )}
          </div>

          {grades.length > 0 && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Preview</h3>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant={grades.every((g) => g.isValid) ? "default" : "destructive"}
                  >
                    {grades.filter((g) => g.isValid).length} / {grades.length} Valid
                  </Badge>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Branch Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Errors</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {grades.map((grade, index) => (
                      <TableRow key={index}>
                        <TableCell>{grade.gradeName}</TableCell>
                        <TableCell>
                          <Badge
                            variant={grade.isValid ? "default" : "destructive"}
                          >
                            {grade.isValid ? "Valid" : "Invalid"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {grade.errors.length > 0 ? (
                            <ul className="list-disc list-inside text-red-500">
                              {grade.errors.map((error, i) => (
                                <li key={i}>{error}</li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-green-500">No errors</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {grades.some((g) => g.isValid) && (
                <div className="mt-6">
                  <Button
                    onClick={handleSubmit}
                    disabled={loading || !grades.some((g) => g.isValid)}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        Importing Branches...
                      </div>
                    ) : (
                      "Import Valid Branches"
                    )}
                  </Button>
                  {loading && (
                    <Progress value={progress} className="mt-4" />
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 