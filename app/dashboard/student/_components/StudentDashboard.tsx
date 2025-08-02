"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { 
  Tag, 
  Heart, 
  Plane, 
  User, 
  Mail, 
  Phone, 
  Calendar,
  MapPin,
  GraduationCap,
  Award,
  BookOpen,
  Clock,
  CheckCircle,
  Star,
  TrendingUp,
  Zap,
  Sparkles
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API } from '@/lib/config';
import Loading from '@/app/loading';

interface StudentProfile {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  studentId?: string;
  admissionDate: string;
  status?: string;
  profilePicture?: string;
  parent?: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
  };
  studentClassroom: Array<{
    classroom: {
      className: string;
      grade: {
        gradeName: string;
      };
    };
  }>;
}

const StudentDashboard = () => {
  const { data: profile, isLoading: profileLoading } = useQuery<StudentProfile>({
    queryKey: ['student-profile'],
    queryFn: async () => {
      const response = await axios.get(`${API}/student/profile`);
      return response.data;
    },
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (profileLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-8">
      {/* Awesome Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center space-x-2 bg-[#28a745] text-white px-6 py-3 rounded-full mb-4">
          <Sparkles className="w-5 h-5 animate-pulse" />
          <span className="font-semibold">Student Dashboard</span>
        </div>
        <h1 className="text-4xl font-bold text-[#28a745] mb-2">
          Welcome back, {profile?.firstName}!
        </h1>
        <p className="text-gray-600 text-lg">Your academic journey at a glance</p>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-green-50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">TOTAL BILLED</p>
                <p className="text-2xl font-bold text-[#28a745]">Ksh. 1,162,200.00</p>
              </div>
              <div className="w-12 h-12 bg-[#28a745] rounded-xl flex items-center justify-center shadow-lg">
                <Tag className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-green-50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">TOTAL PAID</p>
                <p className="text-2xl font-bold text-[#28a745]">Ksh. 1,083,700.00</p>
              </div>
              <div className="w-12 h-12 bg-[#28a745] rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-green-50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">BALANCE</p>
                <p className="text-2xl font-bold text-[#28a745]">Ksh. 78,500.00</p>
              </div>
              <div className="w-12 h-12 bg-[#28a745] rounded-xl flex items-center justify-center shadow-lg">
                <Plane className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-green-50">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="relative inline-block mb-6">
                  <Avatar className="w-32 h-32 border-4 border-white shadow-2xl">
                    <AvatarImage src={profile?.profilePicture} />
                    <AvatarFallback className="text-3xl font-bold bg-[#28a745] text-white">
                      {getInitials(profile?.firstName || '', profile?.lastName || '')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#28a745] rounded-full flex items-center justify-center shadow-lg">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {profile?.firstName} {profile?.lastName}
                </h2>
                <p className="text-gray-600 mb-4">{profile?.email}</p>
                
                <div className="flex justify-center space-x-2 mb-6">
                  <Badge className="bg-[#28a745] text-white px-4 py-1">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Active Student
                  </Badge>
                  <Badge variant="outline" className="border-[#28a745] text-[#28a745] px-4 py-1">
                    {profile?.studentClassroom?.[0]?.classroom.grade.gradeName || 'No Grade'} Grade
                  </Badge>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 mt-8">
                  <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <BookOpen className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <p className="text-sm text-gray-600">Subjects</p>
                    <p className="text-lg font-bold text-gray-900">8</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <TrendingUp className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <p className="text-sm text-gray-600">GPA</p>
                    <p className="text-lg font-bold text-gray-900">3.8</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Personal Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Details Card */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-green-50">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-xl">
              <CardTitle className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span>Personal Information</span>
              </CardTitle>
              <CardDescription>Your basic personal details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Student ID</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.studentId || 'Not assigned'}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Full Name</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.firstName} {profile?.lastName}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Gender</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.gender}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Date of Birth</p>
                      <p className="text-sm font-semibold text-gray-900">{formatDate(profile?.dateOfBirth || '')}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Phone Number</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.phone || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Email Address</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.email || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Academic Information Card */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-green-50">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-xl">
              <CardTitle className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <span>Academic Information</span>
              </CardTitle>
              <CardDescription>Your academic details and enrollment information</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Grade Level</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.studentClassroom?.[0]?.classroom.grade.gradeName || 'Not assigned'}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Class</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.studentClassroom?.[0]?.classroom.className || 'Not assigned'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Admission Date</p>
                      <p className="text-sm font-semibold text-gray-900">{formatDate(profile?.admissionDate || '')}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Status</p>
                      <p className="text-sm font-semibold text-gray-900">{profile?.status || 'Active'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-green-50">
            <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 rounded-t-xl">
              <CardTitle className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                <span>Address Information</span>
              </CardTitle>
              <CardDescription>Your residential address and location details</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 p-4 bg-white rounded-xl shadow-sm">
                <div className="w-10 h-10 bg-[#28a745] rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Residential Address</p>
                  <p className="text-sm font-semibold text-gray-900">{profile?.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard; 