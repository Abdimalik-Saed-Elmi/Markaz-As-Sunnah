'use client'
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";

const ClassroomProfile = ({ classroom }: { classroom: any }) => {
    const institutionSlug = useInstitutionSlug();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
    return (
        <div className="flex flex-col gap-6 p-6 bg-gray-50 rounded-lg shadow-lg">
            {/* Classroom Header Information */}
            <Card className="bg-white overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
                    <h1 className="text-3xl font-bold text-white">
                        {classroom.className}
                    </h1>
                    <div className="flex flex-wrap gap-3 mt-2">
                        <span className="px-3 py-1 text-xs font-medium bg-white/20 text-white rounded-full">
                            Branch: {classroom.grade?.gradeName}
                        </span>
                        <span className="px-3 py-1 text-xs font-medium bg-white/20 text-white rounded-full">
                            Academic Year: {classroom.academicYear}
                        </span>
                        <span className="px-3 py-1 text-xs font-medium bg-white/20 text-white rounded-full">
                            ID: {classroom.id?.substring(0, 8)}
                        </span>
                    </div>
                </div>
                <CardContent className="py-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg text-center">
                            <div className="text-3xl font-bold text-blue-600">
                                {classroom.StudentClassroom?.length || 0}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">Students</div>
                        </div>

                        <div className="bg-green-50 p-4 rounded-lg text-center">
                            <div className="text-3xl font-bold text-green-600">
                                {classroom.classroomSubjects?.length || 0}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">Subjects</div>
                        </div>

                        <div className="bg-purple-50 p-4 rounded-lg text-center">
                            <div className="text-3xl font-bold text-purple-600">
                                {classroom.Attendance?.length || 0}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">
                                Attendance Records
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Subjects Section */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg
                                className="w-6 h-6 text-blue-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                />
                            </svg>
                            Subjects
                        </CardTitle>
                        <Link
                            href={pathForAdminInstitution(institutionSlug, "/class/classroom-subject/add")}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm flex items-center gap-1"
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                />
                            </svg>
                            Add Subject
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {classroom.classroomSubjects &&
                        classroom.classroomSubjects.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Subject
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Subject Code
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Teacher
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Schedule
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {classroom.classroomSubjects.map((subject: any) => (
                                        <tr
                                            key={subject.id}
                                            className="hover:bg-gray-50 transition-colors duration-200"
                                        >
                                            <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">
                                                {subject.subject?.subjectName}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {subject.subject?.subjectCode}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {subject.teacher
                                                    ? `${subject.teacher.firstName} ${subject.teacher.lastName}`
                                                    : "Not Assigned"}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                                                {subject.schedule}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <svg
                                className="mx-auto h-12 w-12 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            <p className="mt-2 text-gray-600">
                                No subjects found for this classroom.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Students Section */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg
                                className="w-6 h-6 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                            Enrolled Students
                        </CardTitle>
                        <Link
                            href={pathForAdminInstitution(institutionSlug, `/class/classroom/assign/${classroom.id}`)}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm flex items-center gap-1"
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                />
                            </svg>
                            Assign Student
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {classroom.StudentClassroom &&
                        classroom.StudentClassroom.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Student ID
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Name
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Gender
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Contact
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Enrolled Date
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {classroom.StudentClassroom.map((enrollment: any) => (
                                        <tr
                                            key={enrollment.id}
                                            className="hover:bg-gray-50 transition-colors duration-200"
                                        >
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {enrollment.student?.studentId}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">
                                                {enrollment.student?.firstName}{" "}
                                                {enrollment.student?.lastName}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {enrollment.student?.gender}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-gray-500 text-sm">
                                                {enrollment.student?.email}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                                                {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <button className="px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors text-xs">
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <svg
                                className="mx-auto h-12 w-12 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                                />
                            </svg>
                            <p className="mt-2 text-gray-600">
                                No students enrolled in this classroom.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Attendance Section */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-amber-100">
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg
                                className="w-6 h-6 text-amber-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                            Attendance Records
                        </CardTitle>
                        <div className="flex items-center gap-3">
                            <input
                                type="date"
                                value={selectedDate}
                                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                onChange={(e) => {
                                    setSelectedDate(e.target.value);
                                }}
                            />
                            <Link
                                href={pathForAdminInstitution(institutionSlug, `/student/attendance/add/${classroom.id}`)}
                                className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors text-sm flex items-center gap-1"
                            >
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                    />
                                </svg>
                                Take Attendance
                            </Link>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {classroom.Attendance && classroom.Attendance.length > 0 ? (
                        <div>
                            {/* Selected date's attendance section */}
                            <div className="mb-6">
                                <div className="border-l-4 border-amber-500 pl-3 mb-3">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        Attendance for {new Date(selectedDate).toLocaleDateString()}
                                    </h3>
                                </div>
                                <div className="overflow-x-auto bg-gray-50 rounded-lg">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                    Student ID
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                    Name
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {/* Filter to show only selected date's attendance */}
                                            {classroom.Attendance.filter(
                                                (record: any) =>
                                                    new Date(record.date).toISOString().split("T")[0] === selectedDate
                                            ).length > 0 ? (
                                                classroom.Attendance.filter(
                                                    (record: any) =>
                                                        new Date(record.date).toISOString().split("T")[0] === selectedDate
                                                ).map((record: any) => (
                                                    <tr key={record.id} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            {record.student?.studentId}
                                                        </td>
                                                        <td className="px-4 py-3 whitespace-nowrap font-medium">
                                                            {record.student?.firstName}{" "}
                                                            {record.student?.lastName}
                                                        </td>
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <span
                                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${record.status === "PRESENT"
                                                                        ? "bg-green-100 text-green-800"
                                                                        : record.status === "LATE"
                                                                            ? "bg-yellow-100 text-yellow-800"
                                                                            : "bg-red-100 text-red-800"
                                                                    }`}
                                                            >
                                                                {record.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <div className="flex gap-2">
                                                                <button className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded hover:bg-green-200">
                                                                    Present
                                                                </button>
                                                                <button className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200">
                                                                    Late
                                                                </button>
                                                                <button className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200">
                                                                    Absent
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="px-4 py-8 text-center text-gray-500"
                                                    >
                                                        No attendance records for {new Date(selectedDate).toLocaleDateString()}. Take attendance to
                                                        get started.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-between items-center">
                                <div className="flex gap-3">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        Present
                                    </span>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                        Late
                                    </span>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                        Absent
                                    </span>
                                </div>
                                <Link
                                    href={pathForAdminInstitution(institutionSlug, `/student/attendance/report/${classroom.id}`)}
                                    className="text-sm text-blue-600 hover:text-blue-800"
                                >
                                    View Full Attendance Report →
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <svg
                                className="mx-auto h-12 w-12 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                            <p className="mt-2 text-gray-600">
                                No attendance records found for this classroom.
                            </p>
                            <Link
                                href={pathForAdminInstitution(institutionSlug, `/student/attendance/add/${classroom.id}`)}
                                className="mt-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-amber-700 bg-amber-100 hover:bg-amber-200"
                            >
                                Take First Attendance
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default ClassroomProfile;
