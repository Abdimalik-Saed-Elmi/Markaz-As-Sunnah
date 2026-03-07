"use client";

import React, { useState, useCallback, useEffect } from "react";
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
  CardFooter,
} from "@/components/ui/card";
import { Loader2, Upload, ArrowLeft, Download, AlertCircle } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

interface Grade {
  id: string;
  gradeName: string;
}

interface AcademicPeriod {
  id: string;
  name: string;
  academicYear: string;
  term: string;
  status?: string;
}

interface ClassroomData {
  className: string;
  gradeName: string;
  gradeId: string;
  isValid: boolean;
  errors: string[];
}

export default function ImportClassroomsPage() {
  const router = useRouter();
  const institutionSlug = useInstitutionSlug();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [classrooms, setClassrooms] = useState<ClassroomData[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [academicPeriods, setAcademicPeriods] = useState<AcademicPeriod[]>([]);
  const [selectedAcademicPeriodId, setSelectedAcademicPeriodId] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editData, setEditData] = useState<ClassroomData | null>(null);

  // Fetch grades and academic periods from the database
  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch grades
        const gradesRes = await fetch(`${API}/admin/class/grade`);
        if (!gradesRes.ok) throw new Error("Failed to fetch branches");
        const gradesData = await gradesRes.json();
        setGrades(gradesData);
        
        // Fetch academic periods
        const periodsRes = await fetch(`${API}/admin/academic/period`);
        if (!periodsRes.ok) throw new Error("Failed to fetch academic periods");
        const periodsData = await periodsRes.json();
        setAcademicPeriods(periodsData);
      } catch (error: any) {
        toast.error(error.message || "Error fetching data");
      }
    }
    fetchData();
  }, [API]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API}/admin/class/classroom/import/preview`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to process file");
      }

      const data = await response.json();
      // Map gradeName to gradeId
      const mapped = data.map((row: any) => {
        const grade = grades.find(g => g.gradeName === row.gradeName);
        
        return {
          ...row,
          gradeId: grade ? grade.id : "",
          isValid: grade ? true : false,
          errors: grade ? [] : ["Branch not found"]
        };
      });
      setClassrooms(mapped);
    } catch (error: any) {
      toast.error(error.message || "Error processing file");
    } finally {
      setUploading(false);
    }
  }, [grades, API]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
  });

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditData(classrooms[index]);
  };

  const handleSaveEdit = (index: number) => {
    if (editData) {
      const newClassrooms = [...classrooms];
      newClassrooms[index] = editData;
      setClassrooms(newClassrooms);
      setEditingIndex(null);
      setEditData(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditData(null);
  };

  const handleGradeChange = (gradeId: string) => {
    if (editData) {
      const grade = grades.find(g => g.id === gradeId);
      setEditData({ 
        ...editData, 
        gradeId, 
        gradeName: grade ? grade.gradeName : "",
        isValid: grade ? true : false,
        errors: grade ? [] : ["Branch not found"]
      });
    }
  };

  const handleAcademicPeriodChange = (periodId: string) => {
    setSelectedAcademicPeriodId(periodId);
  };

  const handleSubmit = async () => {
    if (classrooms.length === 0) return;
    if (!selectedAcademicPeriodId) {
      toast.error("Please select an academic period");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // Prepare data with proper IDs and add the selected academic period to all classrooms
      const payload = classrooms
        .filter(c => c.isValid) // Only include valid classrooms
        .map(c => ({
          className: c.className,
          gradeId: c.gradeId,
          academicPeriodId: selectedAcademicPeriodId,
        }));
      
      const response = await fetch(`${API}/admin/class/classroom/import/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ classrooms: payload }),
      });

      if (!response.ok) {
        throw new Error("Failed to import classrooms");
      }

      const result = await response.json();
      toast.success(`Successfully imported ${result.processed} classrooms`);
      router.push(pathForAdminInstitution(institutionSlug, "/class/classroom"));
    } catch (error: any) {
      toast.error(error.message || "Error importing classrooms");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch(`${API}/admin/class/classroom/import/template`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "classroom_template.xlsx";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      toast.error("Error downloading template");
    }
  };

  const selectedPeriod = academicPeriods.find(p => p.id === selectedAcademicPeriodId);

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 flex justify-between items-center">
        <Link
          href={pathForAdminInstitution(institutionSlug, "/class/classroom")}
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <ArrowLeft className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300" />
          <span className="font-semibold">Back to classrooms</span>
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

      {/* Academic Period Selection Card */}
      <Card className="max-w-4xl mx-auto mb-6 bg-white shadow-md border border-indigo-100 rounded-xl">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold">Select Academic Period</CardTitle>
          <CardDescription>
            Choose the academic period for all classrooms you're importing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedAcademicPeriodId}
            onValueChange={handleAcademicPeriodChange}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select an academic period" />
            </SelectTrigger>
            <SelectContent>
              {academicPeriods.map((period) => (
                <SelectItem key={period.id} value={period.id}>
                  {period.name} ({period.academicYear}, {period.term})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
        {selectedPeriod && (
          <CardFooter className="bg-indigo-50 py-2 px-6 text-sm">
            <div className="flex items-center justify-between w-full">
              <span className="text-indigo-700 font-medium">Selected: {selectedPeriod.name}</span>
              <span className="text-indigo-600">
                Status: {selectedPeriod.status || "ACTIVE"}
              </span>
            </div>
          </CardFooter>
        )}
      </Card>

      <Card className="max-w-4xl mx-auto my-6 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
        <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
        <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
              <Upload className="h-7 w-7 text-white" />
            </div>
            <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
              Import Classrooms
            </CardTitle>
          </div>
          <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
            Upload an Excel file containing classroom information
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-10 px-10">
          {!selectedAcademicPeriodId && classrooms.length > 0 && (
            <Alert className="mb-6 bg-amber-50 border-amber-200">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <AlertTitle className="text-amber-800">Academic Period Required</AlertTitle>
              <AlertDescription className="text-amber-700">
                Please select an academic period above before importing classrooms.
              </AlertDescription>
            </Alert>
          )}
          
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

          {classrooms.length > 0 && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Preview</h3>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant={classrooms.every((c) => c.isValid) ? "outline" : "destructive"}
                  >
                    {classrooms.filter((c) => c.isValid).length} / {classrooms.length} Valid
                  </Badge>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Classroom Name</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {classrooms.map((classroom, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          {editingIndex === index ? (
                            <Input
                              value={editData?.className || ""}
                              onChange={(e) =>
                                setEditData({ ...editData!, className: e.target.value })
                              }
                              className="w-full"
                            />
                          ) : (
                            classroom.className
                          )}
                        </TableCell>
                        <TableCell>
                          {editingIndex === index ? (
                            <Select
                              value={editData?.gradeId || ""}
                              onValueChange={handleGradeChange}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select branch" />
                              </SelectTrigger>
                              <SelectContent>
                                {grades.map((grade) => (
                                  <SelectItem key={grade.id} value={grade.id}>
                                    {grade.gradeName}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            classroom.gradeName
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={classroom.isValid ? "outline" : "destructive"}
                          >
                            {classroom.isValid ? "Valid" : "Invalid"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {editingIndex === index ? (
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() => handleSaveEdit(index)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEdit}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(index)}
                            >
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {classrooms.some((c) => c.isValid) && (
                <div className="mt-6">
                  <Button
                    onClick={handleSubmit}
                    disabled={loading || !selectedAcademicPeriodId || !classrooms.some((c) => c.isValid)}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        Importing Classrooms...
                      </div>
                    ) : (
                      "Import Valid Classrooms"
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