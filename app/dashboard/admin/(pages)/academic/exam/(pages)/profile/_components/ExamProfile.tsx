import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';



const ExamProfile = ({ exam } : {exam: any}) => {
    return (
        <div className="flex flex-col gap-6 p-6 bg-gray-50 rounded-lg shadow-lg">
            {/* Exam Information */}
            <div className="w-full">
                <Card className="bg-white overflow-hidden">
                    <div className="h-20 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
                    <CardContent className="py-6">
                        <div className="text-center space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{exam.name}</h2>
                                <p className="text-sm text-gray-500">Type: {exam.examType?.name}</p>
                                <p className="text-sm text-gray-500">Description: {exam.description}</p>
                                <p className="text-sm text-gray-500">ID: {exam.id}</p>
                            </div>
                            
                            <div className="flex justify-center gap-2">
                                <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                                    exam.status === 'DRAFT' 
                                        ? 'bg-yellow-100 text-yellow-800' 
                                        : 'bg-green-100 text-green-800'
                                }`}>
                                    {exam.status}
                                </span>
                                <span className="px-3 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                                    {exam.classrooms?.length || 0} Classrooms
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Schedule Information */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                    <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Exam Schedule
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Start Date:</p>
                                <p className="font-semibold">{new Date(exam.startDate).toLocaleDateString()} at {new Date(exam.startDate).toLocaleTimeString()}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">End Date:</p>
                                <p className="font-semibold">{new Date(exam.endDate).toLocaleDateString()} at {new Date(exam.endDate).toLocaleTimeString()}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
            {/* Classrooms Section */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                    <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        Participating Classrooms
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {exam.classrooms && exam.classrooms.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class Name</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Branch</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Academic Year</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Subjects</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {exam.classrooms.map((classroomData: any) => (
                                        <tr key={classroomData.id} className="hover:bg-gray-50 transition-colors duration-200">
                                            <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">
                                                {classroomData.classroom?.className}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {classroomData.classroom?.grade?.gradeName}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {classroomData.classroom?.academicYear}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                                                    {classroomData.classroom?.classroomSubjects?.length || 0} subjects
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            <p className="mt-2 text-gray-600">No classrooms assigned to this exam.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default ExamProfile;