import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';



const SubjectProfile = ({ subject } : {subject: any}) => {
    return (
        <div className="flex flex-col gap-6 p-6 bg-gray-50 rounded-lg shadow-lg">
            {/* Subject Information */}
            <div className="w-full">
                <Card className="bg-white overflow-hidden">
                    <div className="relative h-32 bg-gradient-to-r from-blue-500 to-indigo-600">
                        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                            <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg bg-white flex items-center justify-center">
                                <span className="text-4xl font-bold text-indigo-600">{subject.subjectName?.charAt(0) || 'G'}</span>
                            </div>
                        </div>
                    </div>
                    <CardContent className="pt-20 pb-6">
                        <div className="text-center space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{subject.subjectName}</h2>
                                <p className="text-sm text-gray-500">Subject ID: {subject.id}</p>
                                <p className="text-sm text-gray-500">Created: {new Date(subject.createdAt).toLocaleDateString()}</p>
                            </div>
                            
                            <div className="flex justify-center gap-2">
                                <span className="px-3 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                                    {subject.classrooms?.length || 0} Classes
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Classrooms Section */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                    <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        Classrooms
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {subject.classrooms && subject.classrooms.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class Name</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Academic Year</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Students</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {subject.classrooms.map((classroom: any) => (
                                        <tr key={classroom.id} className="hover:bg-gray-50 transition-colors duration-200">
                                            <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">{classroom.className}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{new Date(classroom.academicYear).getFullYear()}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{classroom.StudentClassroom?.length || 0}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(classroom.createdAt).toLocaleDateString()}</td>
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
                            <p className="mt-2 text-gray-600">No classrooms found for this subject.</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Statistics Card */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                    <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        Subject Statistics
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg text-center">
                            <div className="text-3xl font-bold text-blue-600">{subject.classrooms?.length || 0}</div>
                            <div className="text-sm text-gray-600 mt-1">Total Classes</div>
                        </div>
                        
                        <div className="bg-green-50 p-4 rounded-lg text-center">
                            <div className="text-3xl font-bold text-green-600">
                                {subject.classrooms?.reduce((sum: number, classroom: any) => sum + (classroom.classroomSubjects?.length || 0), 0) || 0}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">Subjects Taught</div>
                        </div>
                        
                        <div className="bg-purple-50 p-4 rounded-lg text-center">
                            <div className="text-3xl font-bold text-purple-600">
                                {subject.classrooms?.reduce((sum: number, classroom: any) => sum + (classroom.StudentClassroom?.length || 0), 0) || 0}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">Total Students</div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SubjectProfile;