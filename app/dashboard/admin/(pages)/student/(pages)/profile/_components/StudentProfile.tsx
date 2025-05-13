import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Mail, Phone, MapPin, Calendar, GraduationCap, Users, Award, DollarSign, BookOpen, Clock } from 'lucide-react';

const StudentProfile = ({ student }: { student: any }) => {
    // Calculate attendance percentage (mock data)
    const attendancePercentage = 92;
    // Calculate average grade (mock data)
    const averageGrade = 'A';
    // Calculate fee payment status (mock data)
    const feePaymentStatus = 85;

    return (
        <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
            {/* Left Section - Student Profile */}
            <div className="md:w-1/3 space-y-6">
                <Card className="bg-white/80 backdrop-blur-md overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <div className="relative h-40 bg-gradient-to-r from-blue-600 to-indigo-600">
                        <div className="absolute inset-0 bg-[url('/patterns/grid.svg')] opacity-10"></div>
                        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                            <div className="relative">
                                <img
                                    src={`https://ui-avatars.com/api/?name=${student.firstName}+${student.lastName}&background=random&size=128`}
                                    alt="Student Avatar"
                                    className="w-32 h-32 rounded-xl border-4 border-white shadow-lg transform transition-transform duration-300 hover:scale-105"
                                />
                                <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1 border-2 border-white">
                                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <CardContent className="pt-20 pb-6">
                        <div className="text-center space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
                                    {student.firstName} {student.lastName}
                                </h2>
                                <div className="flex items-center justify-center gap-2 mt-2">
                                    <Badge variant="outline" className="bg-blue-50/50 text-blue-600 border-blue-200">
                                        {student.studentId || 'Not assigned'}
                                    </Badge>
                                    <Badge variant="outline" className="bg-indigo-50/50 text-indigo-600 border-indigo-200">
                                        {new Date(student.admissionDate).toLocaleDateString()}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex justify-center gap-2">
                                <Badge className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white">
                                    {student.gender}
                                </Badge>
                            </div>

                            <div className="space-y-3 pt-4 border-t">
                                {student.email && (
                                    <div className="flex items-center justify-center gap-2 group">
                                        <div className="p-2 rounded-full bg-blue-50 group-hover:bg-blue-100 transition-colors">
                                            <Mail className="w-4 h-4 text-blue-600" />
                                        </div>
                                        <span className="text-gray-600 group-hover:text-blue-600 transition-colors">{student.email}</span>
                                    </div>
                                )}
                                {student.phone && (
                                    <div className="flex items-center justify-center gap-2 group">
                                        <div className="p-2 rounded-full bg-green-50 group-hover:bg-green-100 transition-colors">
                                            <Phone className="w-4 h-4 text-green-600" />
                                        </div>
                                        <span className="text-gray-600 group-hover:text-green-600 transition-colors">{student.phone}</span>
                                    </div>
                                )}
                                {student.address && (
                                    <div className="flex items-center justify-center gap-2 group">
                                        <div className="p-2 rounded-full bg-purple-50 group-hover:bg-purple-100 transition-colors">
                                            <MapPin className="w-4 h-4 text-purple-600" />
                                        </div>
                                        <span className="text-gray-600 group-hover:text-purple-600 transition-colors">{student.address}</span>
                                    </div>
                                )}
                                {student.dateOfBirth && (
                                    <div className="flex items-center justify-center gap-2 group">
                                        <div className="p-2 rounded-full bg-amber-50 group-hover:bg-amber-100 transition-colors">
                                            <Calendar className="w-4 h-4 text-amber-600" />
                                        </div>
                                        <span className="text-gray-600 group-hover:text-amber-600 transition-colors">
                                            {new Date(student.dateOfBirth).toLocaleDateString()}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Stats */}
                <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                        <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <Award className="w-5 h-5 text-indigo-600" />
                            Performance Overview
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Attendance Rate</span>
                                <span className="font-medium text-blue-600">{attendancePercentage}%</span>
                            </div>
                            <Progress value={attendancePercentage} className="h-2" />
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Average Grade</span>
                                <span className="font-medium text-green-600">{averageGrade}</span>
                            </div>
                            <Progress value={90} className="h-2" />
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Fee Payment</span>
                                <span className="font-medium text-purple-600">{feePaymentStatus}%</span>
                            </div>
                            <Progress value={feePaymentStatus} className="h-2" />
                        </div>
                    </CardContent>
                </Card>

                {/* Parent Information */}
                {student.parent && (
                    <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                        <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50">
                            <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                <Users className="w-5 h-5 text-emerald-600" />
                                Parent Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-emerald-50">
                                        <Users className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800">{student.parent.firstName} {student.parent.lastName}</p>
                                        <p className="text-sm text-gray-500">{student.parent.occupation || 'Not specified'}</p>
                                    </div>
                                </div>
                                <div className="space-y-2 pl-12">
                                    {student.parent.phone && (
                                        <div className="flex items-center gap-2 group">
                                            <Phone className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                                            <span className="text-sm text-gray-600 group-hover:text-emerald-600 transition-colors">
                                                {student.parent.phone}
                                            </span>
                                        </div>
                                    )}
                                    {student.parent.email && (
                                        <div className="flex items-center gap-2 group">
                                            <Mail className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                                            <span className="text-sm text-gray-600 group-hover:text-emerald-600 transition-colors">
                                                {student.parent.email}
                                            </span>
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
                <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                        <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-blue-600" />
                            Class Enrollment
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {student.studentClassroom && student.studentClassroom.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead>
                                        <tr className="bg-gray-50/50">
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Grade</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Academic Year</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Enrolled Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {student.studentClassroom.map((enrollment: any) => (
                                            <tr key={enrollment.id} className="hover:bg-blue-50/50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <div className="p-1.5 rounded-full bg-blue-50">
                                                            <BookOpen className="w-4 h-4 text-blue-600" />
                                                        </div>
                                                        <span className="font-medium text-blue-600">{enrollment.classroom?.className}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <Badge variant="outline" className="bg-indigo-50/50 text-indigo-600 border-indigo-200">
                                                        {enrollment.classroom?.grade?.gradeName}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-600">{enrollment.classroom?.academicYear}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2 text-gray-500">
                                                        <Clock className="w-4 h-4" />
                                                        {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                                    <BookOpen className="w-6 h-6 text-blue-600" />
                                </div>
                                <p className="text-gray-600">No class enrollment found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Exam Results */}
                <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-violet-50">
                        <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <GraduationCap className="w-5 h-5 text-purple-600" />
                            Exam Results
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {student.examResults && student.examResults.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead>
                                        <tr className="bg-gray-50/50">
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Exam</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Subject</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Score</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Grade</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {student.examResults.map((result: any) => (
                                            <tr key={result.id} className="hover:bg-purple-50/50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <div className="p-1.5 rounded-full bg-purple-50">
                                                            <GraduationCap className="w-4 h-4 text-purple-600" />
                                                        </div>
                                                        <span className="font-medium text-purple-600">{result.exam?.examName}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-600">{result.exam?.course?.subject?.subjectName}</td>
                                                <td className="px-4 py-3 whitespace-nowrap font-semibold text-gray-800">{result.score}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <Badge className={`${
                                                        result.grade === 'A' ? 'bg-green-100 text-green-800' :
                                                        result.grade === 'B' ? 'bg-blue-100 text-blue-800' :
                                                        result.grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                                                        result.grade === 'D' ? 'bg-orange-100 text-orange-800' :
                                                        'bg-red-100 text-red-800'
                                                    }`}>
                                                        {result.grade}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2 text-gray-500">
                                                        <Calendar className="w-4 h-4" />
                                                        {new Date(result.exam?.examDate).toLocaleDateString()}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="mx-auto w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center mb-4">
                                    <GraduationCap className="w-6 h-6 text-purple-600" />
                                </div>
                                <p className="text-gray-600">No exam results found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Fee Information */}
                <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50">
                        <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-emerald-600" />
                            Fee Records
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {student.fees && student.fees.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead>
                                        <tr className="bg-gray-50/50">
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Term</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Payment Method</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {student.fees.map((fee: any) => (
                                            <tr key={fee.id} className="hover:bg-emerald-50/50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <div className="p-1.5 rounded-full bg-emerald-50">
                                                            <DollarSign className="w-4 h-4 text-emerald-600" />
                                                        </div>
                                                        <span className="font-medium text-emerald-600">{fee.term}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap font-semibold text-gray-800">${fee.amount.toLocaleString()}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2 text-gray-500">
                                                        <Calendar className="w-4 h-4" />
                                                        {new Date(fee.dueDate).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <Badge className={fee.paidDate ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                                        {fee.paidDate ? 'Paid' : 'Unpaid'}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{fee.paymentMethod || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                                    <DollarSign className="w-6 h-6 text-emerald-600" />
                                </div>
                                <p className="text-gray-600">No fee records found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default StudentProfile;