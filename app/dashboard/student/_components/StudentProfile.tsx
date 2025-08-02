"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  CalendarDays, 
  GraduationCap,
  Edit3,
  Save,
  X,
  Camera,
  BookOpen,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  Shield,
  Star,
  TrendingUp,
  Heart,
  Zap
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { API } from '@/lib/config';
import { toast } from 'sonner';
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

const StudentProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery<StudentProfile>({
    queryKey: ['student-profile'],
    queryFn: async () => {
      const response = await axios.get(`${API}/student/profile`);
      return response.data;
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof editData) => {
      const response = await axios.put(`${API}/student/profile`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const handleEdit = () => {
    if (profile) {
      setEditData({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address,
      });
    }
    setIsEditing(true);
  };

  const handleSave = () => {
    updateProfileMutation.mutate(editData);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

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

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#333333]">
            My Profile
          </h1>
          <p className="text-gray-600 mt-1">Manage your personal information and preferences</p>
        </div>
        {!isEditing && (
          <Button 
            onClick={handleEdit}
            className="bg-[#28a745] hover:bg-[#28a745]/90"
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="relative inline-block mb-6">
                  <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
                    <AvatarImage src={profile?.profilePicture} />
                    <AvatarFallback className="text-2xl font-bold bg-[#28a745] text-white">
                      {getInitials(profile?.firstName || '', profile?.lastName || '')}
                    </AvatarFallback>
                  </Avatar>
                  <button className="absolute bottom-2 right-2 w-8 h-8 bg-[#28a745] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200">
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                </div>
                <h2 className="text-2xl font-bold text-[#333333] mb-2">
                  {profile?.firstName} {profile?.lastName}
                </h2>
                <p className="text-gray-600 mb-4">{profile?.email}</p>
                <div className="flex justify-center space-x-2 mb-6">
                  <Badge className="bg-[#28a745] text-white">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Active Student
                  </Badge>
                  <Badge variant="outline" className="border-[#dee2e6] text-[#333333]">
                    {profile?.studentClassroom?.[0]?.classroom.grade.gradeName || 'No Grade'} Grade
                  </Badge>
                </div>
                <div className="space-y-3 text-left">
                  <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                      <User className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#333333]">Student ID</p>
                      <p className="text-sm text-gray-600">{profile?.studentId}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                      <GraduationCap className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#333333]">Class</p>
                      <p className="text-sm text-gray-600">{profile?.studentClassroom?.[0]?.classroom.className || 'No Class'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                      <CalendarDays className="w-4 h-4 text-[#28a745]" />
                    </div>
                                          <div>
                        <p className="text-sm font-medium text-[#333333]">Admission Date</p>
                        <p className="text-sm text-gray-600">{formatDate(profile?.admissionDate || '')}</p>
                      </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information Card */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
              <CardTitle className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span>Personal Information</span>
              </CardTitle>
              <CardDescription>Your basic personal details</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="firstName" className="text-sm font-medium text-[#333333]">First Name</Label>
                    {isEditing ? (
                      <Input
                        id="firstName"
                        value={editData.firstName}
                        onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
                        className="mt-1"
                      />
                    ) : (
                      <p className="mt-1 text-gray-600">{profile?.firstName}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="text-sm font-medium text-[#333333]">Last Name</Label>
                    {isEditing ? (
                      <Input
                        id="lastName"
                        value={editData.lastName}
                        onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
                        className="mt-1"
                      />
                    ) : (
                      <p className="mt-1 text-gray-600">{profile?.lastName}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm font-medium text-[#333333]">Email Address</Label>
                    {isEditing ? (
                      <Input
                        id="email"
                        type="email"
                        value={editData.email}
                        onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                        className="mt-1"
                      />
                    ) : (
                      <p className="mt-1 text-gray-600">{profile?.email || 'Not provided'}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium text-[#333333]">Phone Number</Label>
                    {isEditing ? (
                      <Input
                        id="phone"
                        value={editData.phone}
                        onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                        className="mt-1"
                      />
                    ) : (
                      <p className="mt-1 text-gray-600">{profile?.phone || 'Not provided'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="address" className="text-sm font-medium text-[#333333]">Address</Label>
                    {isEditing ? (
                      <Input
                        id="address"
                        value={editData.address}
                        onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                        className="mt-1"
                      />
                    ) : (
                      <p className="mt-1 text-gray-600">{profile?.address}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-[#333333]">Date of Birth</Label>
                    <p className="mt-1 text-gray-600">{formatDate(profile?.dateOfBirth || '')}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Academic Information Card */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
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
                  <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                      <Award className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#333333]">Student ID</p>
                      <p className="text-sm text-gray-600">{profile?.studentId || 'Not assigned'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#333333]">Grade Level</p>
                      <p className="text-sm text-gray-600">{profile?.studentClassroom?.[0]?.classroom.grade.gradeName || 'Not assigned'}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                      <Clock className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#333333]">Admission Date</p>
                      <p className="text-sm text-gray-600">{formatDate(profile?.admissionDate || '')}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-[#28a745]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#333333]">Status</p>
                      <p className="text-sm text-gray-600">{profile?.status || 'Active'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Parent Information Card */}
          {profile?.parent && (
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
                <CardTitle className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center">
                    <Heart className="w-4 h-4 text-white" />
                  </div>
                  <span>Parent Information</span>
                </CardTitle>
                <CardDescription>Contact details of your parent or guardian</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                      <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                        <User className="w-4 h-4 text-[#28a745]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#333333]">Parent Name</p>
                        <p className="text-sm text-gray-600">{profile.parent.firstName} {profile.parent.lastName}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                      <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                        <Phone className="w-4 h-4 text-[#28a745]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#333333]">Phone Number</p>
                        <p className="text-sm text-gray-600">{profile.parent.phone}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-lg">
                      <div className="w-8 h-8 bg-[#28a745]/10 rounded-lg flex items-center justify-center">
                        <Mail className="w-4 h-4 text-[#28a745]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#333333]">Email Address</p>
                        <p className="text-sm text-gray-600">{profile.parent.email || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex justify-end space-x-4">
              <Button variant="outline" onClick={handleCancel} className="border-[#dee2e6] hover:bg-[#f8f9fa]">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={updateProfileMutation.isPending} className="bg-[#28a745] hover:bg-[#28a745]/90">
                {updateProfileMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProfile; 