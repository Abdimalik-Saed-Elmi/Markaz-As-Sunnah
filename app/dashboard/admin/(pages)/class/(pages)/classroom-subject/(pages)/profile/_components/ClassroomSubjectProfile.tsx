import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';



const ClassroomSubjectProfile = ({ classroomSubject } : {classroomSubject: any}) => {
    return (
        <div className="flex flex-col gap-6 p-6 bg-gray-50 rounded-lg shadow-lg">
            {/* ClassroomSubject Information */}
            <div className="w-full">
            <Card className="bg-white overflow-hidden">
                <div className="h-20 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
                <CardContent className="py-6">
                <div className="text-center space-y-4">
                    <div>
                    <h2 className="text-2xl font-bold text-gray-800">{classroomSubject.subject?.subjectName}</h2>
                    <p className="text-sm text-gray-500">Classroom: {classroomSubject.classroom?.className}</p>
                    <p className="text-sm text-gray-500">Teacher: {classroomSubject.teacher?.firstName} {classroomSubject.teacher?.lastName}</p>
                    <p className="text-sm text-gray-500">ID: {classroomSubject.id}</p>
                    </div>
                    
                    <div className="flex justify-center gap-2">
                    <span className="px-3 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                        {classroomSubject.exams?.length || 0} Exams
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
                Schedule
                </CardTitle>
            </CardHeader>
            <CardContent>
                {classroomSubject.schedule ? (
                <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium">{classroomSubject.schedule}</p>
                </div>
                ) : (
                <div className="text-center py-8">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="mt-2 text-gray-600">No schedule information available.</p>
                </div>
                )}
            </CardContent>
            </Card>

            {/* Exams Section */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Exams
                </CardTitle>
            </CardHeader>
            <CardContent>
                {classroomSubject.exams && classroomSubject.exams.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Exam Name</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Total Marks</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {classroomSubject.exams.map((exam: any) => (
                        <tr key={exam.id} className="hover:bg-gray-50 transition-colors duration-200">
                            <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">{exam.name}</td>
                            <td className="px-4 py-3 whitespace-nowrap">{new Date(exam.date).toLocaleDateString()}</td>
                            <td className="px-4 py-3 whitespace-nowrap">{exam.totalMarks}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                                new Date(exam.date) > new Date() ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                            }`}>
                                {new Date(exam.date) > new Date() ? 'Upcoming' : 'Completed'}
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
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="mt-2 text-gray-600">No exams found for this classroom subject.</p>
                </div>
                )}
            </CardContent>
            </Card>

            {/* Details Card */}
            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Subject Details
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="text-md font-semibold text-gray-700 mb-2">Subject Information</h3>
                    <div className="space-y-2">
                    <p className="text-sm"><span className="font-medium">Name:</span> {classroomSubject.subject?.subjectName}</p>
                    <p className="text-sm"><span className="font-medium">Code:</span> {classroomSubject.subject?.subjectCode}</p>
                    <p className="text-sm"><span className="font-medium">Curriculum:</span> {classroomSubject.subject?.curriculum || 'N/A'}</p>
                    </div>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="text-md font-semibold text-gray-700 mb-2">Teacher Information</h3>
                    <div className="space-y-2">
                    <p className="text-sm"><span className="font-medium">Name:</span> {classroomSubject.teacher?.firstName} {classroomSubject.teacher?.lastName}</p>
                    <p className="text-sm"><span className="font-medium">Email:</span> {classroomSubject.teacher?.email}</p>
                    <p className="text-sm"><span className="font-medium">Phone:</span> {classroomSubject.teacher?.phone || 'N/A'}</p>
                    </div>
                </div>
                </div>
            </CardContent>
            </Card>
        </div>
    );
};

export default ClassroomSubjectProfile;