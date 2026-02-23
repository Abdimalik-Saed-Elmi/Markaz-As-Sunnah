"use client";

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  Heart,
  FileText,
  ExternalLink,
  Shield,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { toast } from "sonner";
import Loading from "@/app/loading";
import { BilingualText } from "@/components/ui/BilingualText";

interface StudentProfile {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  dateOfBirth: string;
  gender: string;
  address: string;
  studentId?: string | null;
  admissionDate: string;
  status?: string | null;
  profilePicture?: string | null;
  profilePictureId?: string | null;
  addressRegion?: string | null;
  addressDistrict?: string | null;
  addressNeighborhood?: string | null;
  clanName?: string | null;
  clanSub?: string | null;
  clanLineage?: string | null;
  hasGuarantor?: boolean;
  guarantorName?: string | null;
  guarantorPhone?: string | null;
  guarantorRelationship?: string | null;
  guarantorAddress?: string | null;
  guarantorIdNumber?: string | null;
  medicalCertificateUrl?: string | null;
  identityDocUrl?: string | null;
  identityDocType?: string | null;
  parent?: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string | null;
  } | null;
  studentClassroom: Array<{
    classroom: {
      className: string;
      grade: { gradeName: string };
    };
  }>;
}

const LABELS = {
  myProfile: { en: "My Profile", ar: "ملفي الشخصي" },
  manageInfo: { en: "Manage your personal information and preferences", ar: "إدارة معلوماتك الشخصية والتفضيلات" },
  editProfile: { en: "Edit Profile", ar: "تعديل الملف" },
  personalInfo: { en: "Personal Information", ar: "معلومات شخصية" },
  basicDetails: { en: "Your basic personal details", ar: "تفاصيلك الشخصية الأساسية" },
  academicInfo: { en: "Academic Information", ar: "معلومات أكاديمية" },
  academicDetails: { en: "Your academic details and enrollment information", ar: "تفاصيلك الأكاديمية وتسجيل القبول" },
  addressInfo: { en: "Address Information", ar: "معلومات العنوان" },
  addressDetails: { en: "Residential address and location details", ar: "العنوان السكني وتفاصيل الموقع" },
  residentialAddress: { en: "Residential Address", ar: "العنوان السكني" },
  region: { en: "Region", ar: "المنطقة" },
  district: { en: "District", ar: "المقاطعة" },
  neighborhood: { en: "Neighborhood", ar: "الحي" },
  clanDetails: { en: "Clan Details", ar: "تفاصيل القبيلة" },
  clanName: { en: "Clan Name", ar: "اسم القبيلة" },
  clanSub: { en: "Sub-clan / Jufo", ar: "تحت القبيلة / جوف" },
  clanLineage: { en: "Lineage / Laf", ar: "النسب / Laf" },
  guarantorDetails: { en: "Guarantor Details", ar: "بيانات الضامن" },
  guarantorName: { en: "Guarantor Name", ar: "اسم الضامن" },
  guarantorPhone: { en: "Guarantor Phone", ar: "هاتف الضامن" },
  guarantorRelationship: { en: "Relationship", ar: "العلاقة" },
  guarantorAddress: { en: "Guarantor Address", ar: "عنوان الضامن" },
  guarantorIdNumber: { en: "ID Number", ar: "رقم الهوية" },
  attachments: { en: "Attachments", ar: "المرفقات" },
  medicalCertificate: { en: "Medical Certificate", ar: "الشهادة الطبية" },
  identityDocument: { en: "Identity Document", ar: "وثيقة الهوية" },
  viewFile: { en: "View file", ar: "عرض الملف" },
  documentType: { en: "Document type", ar: "نوع الوثيقة" },
  parentInfo: { en: "Parent Information", ar: "معلومات ولي الأمر" },
  parentContact: { en: "Contact details of your parent or guardian", ar: "تفاصيل الاتصال بولي الأمر أو الوصي" },
  parentName: { en: "Parent Name", ar: "اسم ولي الأمر" },
  studentId: { en: "Student ID", ar: "رقم الطالب" },
  fullName: { en: "Full Name", ar: "الاسم الكامل" },
  firstName: { en: "First Name", ar: "الاسم الأول" },
  lastName: { en: "Last Name", ar: "الاسم الأخير" },
  email: { en: "Email Address", ar: "البريد الإلكتروني" },
  phone: { en: "Phone Number", ar: "رقم الهاتف" },
  address: { en: "Address", ar: "العنوان" },
  dateOfBirth: { en: "Date of Birth", ar: "تاريخ الميلاد" },
  branch: { en: "Branch", ar: "الفرع" },
  class: { en: "Class", ar: "الصف" },
  admissionDate: { en: "Admission Date", ar: "تاريخ القبول" },
  status: { en: "Status", ar: "الحالة" },
  activeStudent: { en: "Active Student", ar: "طالب نشط" },
  cancel: { en: "Cancel", ar: "إلغاء" },
  saveChanges: { en: "Save Changes", ar: "حفظ التغييرات" },
  notProvided: { en: "Not provided", ar: "غير متوفر" },
  notAssigned: { en: "Not assigned", ar: "غير معيّن" },
  active: { en: "Active", ar: "نشط" },
};

const ID_DOC_TYPES: Record<string, string> = {
  PASSPORT: "Passport",
  NATIONAL_ID: "National ID",
  DRIVING_LICENSE: "Driving License",
  DRIVER_LICENSE: "Driver License",
  OTHER: "Other",
};

const StudentProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
  });

  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery<StudentProfile>({
    queryKey: ["student-profile"],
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
      queryClient.invalidateQueries({ queryKey: ["student-profile"] });
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });

  const handleEdit = () => {
    if (profile) {
      setEditData({
        firstName: profile.firstName ?? "",
        lastName: profile.lastName ?? "",
        email: profile.email ?? "",
        phone: profile.phone ?? "",
        address: profile.address ?? "",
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

  const getInitials = (firstName: string, lastName: string) =>
    `${(firstName || "").charAt(0)}${(lastName || "").charAt(0)}`.toUpperCase();

  const formatDate = (dateString: string) =>
    dateString
      ? new Date(dateString).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "";

  if (isLoading) return <Loading />;
  if (!profile) return null;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#333333]">
            <BilingualText en={LABELS.myProfile.en} ar={LABELS.myProfile.ar} as="span" />
          </h1>
          <p className="text-gray-600 mt-1">
            <BilingualText en={LABELS.manageInfo.en} ar={LABELS.manageInfo.ar} as="span" />
          </p>
        </div>
        {!isEditing && (
          <Button onClick={handleEdit} className="bg-[#28a745] hover:bg-[#28a745]/90">
            <Edit3 className="h-4 w-4 mr-2" />
            <BilingualText en={LABELS.editProfile.en} ar={LABELS.editProfile.ar} as="span" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile card */}
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="relative inline-block">
                  <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
                    <AvatarImage src={profile.profilePicture ?? undefined} />
                    <AvatarFallback className="text-2xl font-bold bg-[#28a745] text-white">
                      {getInitials(profile.firstName, profile.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#28a745] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200"
                    aria-label="Change photo"
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                </div>
                <h2 className="text-2xl font-bold text-[#333333] mt-4">
                  {profile.firstName} {profile.lastName}
                </h2>
                <p className="text-gray-600 mb-4">{profile.email ?? LABELS.notProvided.en}</p>
                <div className="flex justify-center gap-2 mb-6 flex-wrap">
                  <Badge className="bg-[#28a745] text-white">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    <BilingualText en={LABELS.activeStudent.en} ar={LABELS.activeStudent.ar} as="span" />
                  </Badge>
                  <Badge variant="outline" className="border-[#dee2e6] text-[#333333]">
                    {profile.studentClassroom?.[0]?.classroom.grade.gradeName ?? LABELS.notAssigned.en}{" "}
                    <BilingualText en={LABELS.branch.en} ar={LABELS.branch.ar} as="span" />
                  </Badge>
                </div>
                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <User className="w-4 h-4 text-[#28a745]" />
                    <div>
                      <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.studentId.en} ar={LABELS.studentId.ar} as="span" /></p>
                      <p className="text-sm text-gray-600">{profile.studentId ?? "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <GraduationCap className="w-4 h-4 text-[#28a745]" />
                    <div>
                      <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.class.en} ar={LABELS.class.ar} as="span" /></p>
                      <p className="text-sm text-gray-600">{profile.studentClassroom?.[0]?.classroom.className ?? "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <CalendarDays className="w-4 h-4 text-[#28a745]" />
                    <div>
                      <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.admissionDate.en} ar={LABELS.admissionDate.ar} as="span" /></p>
                      <p className="text-sm text-gray-600">{formatDate(profile.admissionDate)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <User className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center text-white" />
                <BilingualText en={LABELS.personalInfo.en} ar={LABELS.personalInfo.ar} as="span" />
              </CardTitle>
              <CardDescription><BilingualText en={LABELS.basicDetails.en} ar={LABELS.basicDetails.ar} as="span" /></CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.firstName.en} ar={LABELS.firstName.ar} as="span" /></Label>
                  {isEditing ? (
                    <Input value={editData.firstName ?? ""} onChange={(e) => setEditData((d) => ({ ...d, firstName: e.target.value }))} className="mt-1" />
                  ) : (
                    <p className="mt-1 text-gray-600">{profile.firstName ?? LABELS.notProvided.en}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.lastName.en} ar={LABELS.lastName.ar} as="span" /></Label>
                  {isEditing ? (
                    <Input value={editData.lastName ?? ""} onChange={(e) => setEditData((d) => ({ ...d, lastName: e.target.value }))} className="mt-1" />
                  ) : (
                    <p className="mt-1 text-gray-600">{profile.lastName ?? LABELS.notProvided.en}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.email.en} ar={LABELS.email.ar} as="span" /></Label>
                  {isEditing ? (
                    <Input type="email" value={editData.email ?? ""} onChange={(e) => setEditData((d) => ({ ...d, email: e.target.value }))} className="mt-1" />
                  ) : (
                    <p className="mt-1 text-gray-600">{profile.email ?? LABELS.notProvided.en}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.phone.en} ar={LABELS.phone.ar} as="span" /></Label>
                  {isEditing ? (
                    <Input value={editData.phone ?? ""} onChange={(e) => setEditData((d) => ({ ...d, phone: e.target.value }))} className="mt-1" />
                  ) : (
                    <p className="mt-1 text-gray-600">{profile.phone ?? LABELS.notProvided.en}</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <Label className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.address.en} ar={LABELS.address.ar} as="span" /></Label>
                  {isEditing ? (
                    <Input value={editData.address ?? ""} onChange={(e) => setEditData((d) => ({ ...d, address: e.target.value }))} className="mt-1" />
                  ) : (
                    <p className="mt-1 text-gray-600">{profile.address ?? LABELS.notProvided.en}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.dateOfBirth.en} ar={LABELS.dateOfBirth.ar} as="span" /></Label>
                  <p className="mt-1 text-gray-600">{formatDate(profile.dateOfBirth)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center text-white" />
                <BilingualText en={LABELS.addressInfo.en} ar={LABELS.addressInfo.ar} as="span" />
              </CardTitle>
              <CardDescription><BilingualText en={LABELS.addressDetails.en} ar={LABELS.addressDetails.ar} as="span" /></CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.residentialAddress.en} ar={LABELS.residentialAddress.ar} as="span" /></p>
                <p className="text-sm font-medium text-gray-900">{profile.address ?? "—"}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.region.en} ar={LABELS.region.ar} as="span" /></p>
                  <p className="text-sm text-gray-900">{profile.addressRegion ?? "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.district.en} ar={LABELS.district.ar} as="span" /></p>
                  <p className="text-sm text-gray-900">{profile.addressDistrict ?? "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.neighborhood.en} ar={LABELS.neighborhood.ar} as="span" /></p>
                  <p className="text-sm text-gray-900">{profile.addressNeighborhood ?? "—"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Clan Details */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center text-white" />
                <BilingualText en={LABELS.clanDetails.en} ar={LABELS.clanDetails.ar} as="span" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.clanName.en} ar={LABELS.clanName.ar} as="span" /></p>
                  <p className="text-sm text-gray-900">{profile.clanName ?? "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.clanSub.en} ar={LABELS.clanSub.ar} as="span" /></p>
                  <p className="text-sm text-gray-900">{profile.clanSub ?? "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.clanLineage.en} ar={LABELS.clanLineage.ar} as="span" /></p>
                  <p className="text-sm text-gray-900">{profile.clanLineage ?? "—"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guarantor Details - only if hasGuarantor */}
          {profile.hasGuarantor && (
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center text-white" />
                  <BilingualText en={LABELS.guarantorDetails.en} ar={LABELS.guarantorDetails.ar} as="span" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.guarantorName.en} ar={LABELS.guarantorName.ar} as="span" /></p>
                    <p className="text-sm text-gray-900">{profile.guarantorName ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.guarantorPhone.en} ar={LABELS.guarantorPhone.ar} as="span" /></p>
                    <p className="text-sm text-gray-900">{profile.guarantorPhone ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.guarantorRelationship.en} ar={LABELS.guarantorRelationship.ar} as="span" /></p>
                    <p className="text-sm text-gray-900">{profile.guarantorRelationship ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.guarantorAddress.en} ar={LABELS.guarantorAddress.ar} as="span" /></p>
                    <p className="text-sm text-gray-900">{profile.guarantorAddress ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.guarantorIdNumber.en} ar={LABELS.guarantorIdNumber.ar} as="span" /></p>
                    <p className="text-sm text-gray-900">{profile.guarantorIdNumber ?? "—"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Attachments */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center text-white" />
                <BilingualText en={LABELS.attachments.en} ar={LABELS.attachments.ar} as="span" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.medicalCertificate.en} ar={LABELS.medicalCertificate.ar} as="span" /></p>
                {profile.medicalCertificateUrl ? (
                  <a
                    href={profile.medicalCertificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#28a745] hover:underline"
                  >
                    <BilingualText en={LABELS.viewFile.en} ar={LABELS.viewFile.ar} as="span" />
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <p className="text-sm text-gray-500">—</p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1"><BilingualText en={LABELS.identityDocument.en} ar={LABELS.identityDocument.ar} as="span" /></p>
                {profile.identityDocType && (
                  <p className="text-sm text-gray-700 mb-1">
                    <BilingualText en={LABELS.documentType.en} ar={LABELS.documentType.ar} as="span" />:{" "}
                    {ID_DOC_TYPES[profile.identityDocType] ?? profile.identityDocType}
                  </p>
                )}
                {profile.identityDocUrl ? (
                  <a
                    href={profile.identityDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#28a745] hover:underline"
                  >
                    <BilingualText en={LABELS.viewFile.en} ar={LABELS.viewFile.ar} as="span" />
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  !profile.identityDocType && <p className="text-sm text-gray-500">—</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Academic Information */}
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center text-white" />
                <BilingualText en={LABELS.academicInfo.en} ar={LABELS.academicInfo.ar} as="span" />
              </CardTitle>
              <CardDescription><BilingualText en={LABELS.academicDetails.en} ar={LABELS.academicDetails.ar} as="span" /></CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                  <Award className="w-4 h-4 text-[#28a745]" />
                  <div>
                    <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.studentId.en} ar={LABELS.studentId.ar} as="span" /></p>
                    <p className="text-sm text-gray-600">{profile.studentId ?? LABELS.notAssigned.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                  <BookOpen className="w-4 h-4 text-[#28a745]" />
                  <div>
                    <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.branch.en} ar={LABELS.branch.ar} as="span" /></p>
                    <p className="text-sm text-gray-600">{profile.studentClassroom?.[0]?.classroom.grade.gradeName ?? LABELS.notAssigned.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                  <Clock className="w-4 h-4 text-[#28a745]" />
                  <div>
                    <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.admissionDate.en} ar={LABELS.admissionDate.ar} as="span" /></p>
                    <p className="text-sm text-gray-600">{formatDate(profile.admissionDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                  <CheckCircle className="w-4 h-4 text-[#28a745]" />
                  <div>
                    <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.status.en} ar={LABELS.status.ar} as="span" /></p>
                    <p className="text-sm text-gray-600">{profile.status ?? LABELS.active.en}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Parent Information */}
          {profile.parent && (
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="bg-[#f8f9fa] rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-8 h-8 bg-[#28a745] rounded-lg flex items-center justify-center text-white" />
                  <BilingualText en={LABELS.parentInfo.en} ar={LABELS.parentInfo.ar} as="span" />
                </CardTitle>
                <CardDescription><BilingualText en={LABELS.parentContact.en} ar={LABELS.parentContact.ar} as="span" /></CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <User className="w-4 h-4 text-[#28a745]" />
                    <div>
                      <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.parentName.en} ar={LABELS.parentName.ar} as="span" /></p>
                      <p className="text-sm text-gray-600">{profile.parent.firstName} {profile.parent.lastName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <Phone className="w-4 h-4 text-[#28a745]" />
                    <div>
                      <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.phone.en} ar={LABELS.phone.ar} as="span" /></p>
                      <p className="text-sm text-gray-600">{profile.parent.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-[#f8f9fa] rounded-lg">
                    <Mail className="w-4 h-4 text-[#28a745]" />
                    <div>
                      <p className="text-sm font-medium text-[#333333]"><BilingualText en={LABELS.email.en} ar={LABELS.email.ar} as="span" /></p>
                      <p className="text-sm text-gray-600">{profile.parent.email ?? LABELS.notProvided.en}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {isEditing && (
            <div className="flex justify-end gap-4">
              <Button variant="outline" onClick={handleCancel} className="border-[#dee2e6] hover:bg-[#f8f9fa]">
                <X className="h-4 w-4 mr-2" />
                <BilingualText en={LABELS.cancel.en} ar={LABELS.cancel.ar} as="span" />
              </Button>
              <Button onClick={handleSave} disabled={updateProfileMutation.isPending} className="bg-[#28a745] hover:bg-[#28a745]/90">
                {updateProfileMutation.isPending ? (
                  <>Saving...</>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    <BilingualText en={LABELS.saveChanges.en} ar={LABELS.saveChanges.ar} as="span" />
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
