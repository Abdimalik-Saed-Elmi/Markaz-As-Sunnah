import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';



const StudentProfile = ({ student } : {student: any}) => {
    return (
        <div className="flex flex-col md:flex-row gap-6 p-6 bg-gray-50 rounded-lg shadow-lg">
            {/* Left Section - Student Profile */}
            <div className="md:w-1/3">
                <Card className="bg-white overflow-hidden">
                    <div className="relative h-32 bg-gradient-to-r from-blue-500 to-indigo-600">
                        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                            <img
                                src={`https://ui-avatars.com/api/?name=${student.firstName}+${student.lastName}&background=random&size=128`}
                                alt="Student Avatar"
                                className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
                            />
                        </div>
                    </div>
                    <CardContent className="pt-20 pb-6">
                        <div className="text-center space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{student.firstName} {student.lastName}</h2>
                                <p className="text-sm text-gray-500">Student ID: {student.studentId || 'Not assigned'}</p>
                                <p className="text-sm text-gray-500">Admitted: {new Date(student.admissionDate).toLocaleDateString()}</p>
                            </div>
                            
                            <div className="flex justify-center gap-2">
                                <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">{student.gender}</span>
                            </div>

                            <div className="space-y-2 pt-4 border-t">
                                {student.email && (
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-gray-600">{student.email}</span>
                                    </div>
                                )}
                                {student.phone && (
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        <span className="text-gray-600">{student.phone}</span>
                                    </div>
                                )}
                                {student.address && (
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span className="text-gray-600">{student.address}</span>
                                    </div>
                                )}
                                {student.dateOfBirth && (
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-gray-600">{new Date(student.dateOfBirth).toLocaleDateString()}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Parent Information */}
                {student.parent && (
                    <Card className="bg-white mt-6">
                        <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                            <CardTitle className="text-md font-bold text-gray-800 flex items-center gap-2">
                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                Parent Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="space-y-2">
                                <p className="text-base font-medium">{student.parent.firstName} {student.parent.lastName}</p>
                                <div className="text-sm text-gray-600 flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        <span>{student.parent.phone}</span>
                                    </div>
                                    {student.parent.email && (
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            <span>{student.parent.email}</span>
                                        </div>
                                    )}
                                    {student.parent.occupation && (
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            <span>{student.parent.occupation}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Right Section - Student Relations */}
            <div className="flex flex-col md:w-2/3 gap-6">
                {/* Current Classroom */}
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            Class Enrollment
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {student.studentClassroom && student.studentClassroom.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Grade</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Academic Year</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Enrolled Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {student.studentClassroom.map((enrollment: any) => (
                                            <tr key={enrollment.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">{enrollment.classroom?.className}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">{enrollment.classroom?.grade?.gradeName}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">{new Date(enrollment.classroom?.academicYear).getFullYear()}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="mt-2 text-gray-600">No class enrollment found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Exam Results */}
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Exam Results
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {student.examResults && student.examResults.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Exam</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Subject</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Score</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Grade</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {student.examResults.map((result: any) => (
                                            <tr key={result.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap font-medium text-purple-600">{result.exam?.examName}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">{result.exam?.course?.subject?.subjectName}</td>
                                                <td className="px-4 py-3 whitespace-nowrap font-semibold">{result.score}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs rounded-full ${
                                                        result.grade === 'A' ? 'bg-green-100 text-green-800' :
                                                        result.grade === 'B' ? 'bg-blue-100 text-blue-800' :
                                                        result.grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                                                        result.grade === 'D' ? 'bg-orange-100 text-orange-800' :
                                                        'bg-red-100 text-red-800'
                                                    }`}>{result.grade}</span>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(result.exam?.examDate).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="mt-2 text-gray-600">No exam results found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Fee Information */}
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Fee Records
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {student.fees && student.fees.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Term</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Payment Method</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {student.fees.map((fee: any) => (
                                            <tr key={fee.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap font-medium text-green-600">{fee.term}</td>
                                                <td className="px-4 py-3 whitespace-nowrap font-semibold">${fee.amount.toLocaleString()}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(fee.dueDate).toLocaleDateString()}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs rounded-full ${fee.paidDate ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {fee.paidDate ? 'Paid' : 'Unpaid'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{fee.paymentMethod || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="mt-2 text-gray-600">No fee records found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default StudentProfile;