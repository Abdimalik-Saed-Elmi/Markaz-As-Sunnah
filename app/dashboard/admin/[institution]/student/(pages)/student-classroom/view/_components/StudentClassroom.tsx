import React from 'react'

const StudentClassroomView = ({classroom} : {classroom : any}) => {
    console.log('classroom', classroom);
  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-start flex-col md:flex-row gap-6">
            {/* Student Information */}
            <div className="w-full md:w-1/2 space-y-6">
                <div className="border-b pb-4">
                    <h2 className="text-2xl font-bold text-gray-800">Student Information</h2>
                    <div className="mt-4 space-y-3">
                        <div className="flex items-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-800">{classroom.student.firstName} {classroom.student.lastName}</h3>
                                <p className="text-gray-600">Student ID: {classroom.student.studentId}</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-sm text-gray-500">Date of Birth</p>
                        <p className="font-medium">{new Date(classroom.student.dateOfBirth).toLocaleDateString()}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-500">Gender</p>
                        <p className="font-medium">{classroom.student.gender}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{classroom.student.email}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">{classroom.student.phone}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-500">Address</p>
                        <p className="font-medium">{classroom.student.address}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-500">Admission Date</p>
                        <p className="font-medium">{new Date(classroom.student.admissionDate).toLocaleDateString()}</p>
                    </div>
                </div>
            </div>

            {/* Classroom Information */}
            <div className="w-full md:w-1/2 space-y-6">
                <div className="border-b pb-4">
                    <h2 className="text-2xl font-bold text-gray-800">Classroom Information</h2>
                    <div className="mt-4">
                        <div className="flex items-center">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-800">{classroom.classroom.className}</h3>
                                <p className="text-gray-600">Academic Year: {classroom.classroom.academicYear}</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex justify-between">
                            <span className="text-blue-800 font-medium">Status</span>
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                                {classroom.classroom.status}
                            </span>
                        </div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                        <h4 className="font-medium text-gray-700">Enrollment Details</h4>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Enrolled Date</span>
                            <span className="font-medium">{new Date(classroom.enrolledAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}

export default StudentClassroomView