"use client";
import { z } from "zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  FormField,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import axios from "axios";
import { API } from "@/lib/config";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { Student } from "@prisma/client";
import { useQueryClient } from "@tanstack/react-query";
import { createStudentSchema, CreateStudentInput } from "@/app/validationSchema/studentSchema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ParentId from "./ParentId";
import Link from "next/link";
import ImageUpload from "./ImageUpload";
import { parseApiError } from "@/lib/parseApiError";
import { registrationOptionalDefaults } from "@/lib/registrationFormDefaults";
import { AddressSection } from "@/app/dashboard/admin/_components/registration/AddressSection";
import { ClanSection } from "@/app/dashboard/admin/_components/registration/ClanSection";
import { GuarantorSection } from "@/app/dashboard/admin/_components/registration/GuarantorSection";
import { AttachmentSection } from "@/app/dashboard/admin/_components/registration/AttachmentSection";
import { BilingualText } from "@/components/ui/BilingualText";
import { t as formT, toastMessage } from "@/lib/i18n/forms";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

// Using the imported schema to maintain consistency
type FormValues = CreateStudentInput;

/** Optional registration fields that may come from API but are not on Prisma Student type */
type StudentRegistrationExtras = {
  addressRegion?: string | null;
  addressDistrict?: string | null;
  addressNeighborhood?: string | null;
  clanName?: string | null;
  clanSub?: string | null;
  clanLineage?: string | null;
  hasGuarantor?: boolean | null;
  guarantorName?: string | null;
  guarantorPhone?: string | null;
  guarantorRelationship?: string | null;
  guarantorAddress?: string | null;
  guarantorIdNumber?: string | null;
  medicalCertificateUrl?: string | null;
  identityDocUrl?: string | null;
  identityDocType?: string | null;
  otherAttachments?: { label: string; url: string }[] | null;
};

const StudentRegisterForm = ({
  student,
  institutionSlug: institutionSlugProp,
}: {
  student?: Student;
  institutionSlug?: InstitutionSlug | null;
}) => {
  const router = useRouter();
  const slugFromHook = useInstitutionSlug();
  const institutionSlug = institutionSlugProp ?? slugFromHook;
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const source = student as (Student & StudentRegistrationExtras) | undefined;

  const form = useForm<FormValues>({
    resolver: zodResolver(createStudentSchema),
    defaultValues: {
      firstName: source?.firstName ?? "",
      lastName: source?.lastName ?? "",
      dateOfBirth: source?.dateOfBirth ?? undefined,
      gender: source?.gender ?? "",
      address: source?.address ?? "",
      admissionDate: source?.admissionDate ?? undefined,
      phone: source?.phone ?? "",
      email: source?.email ?? "",
      parentId: source?.parentId ?? undefined,
      profileImage: null,
      ...registrationOptionalDefaults,
      addressRegion: source?.addressRegion ?? "",
      addressDistrict: source?.addressDistrict ?? "",
      addressNeighborhood: source?.addressNeighborhood ?? "",
      clanName: source?.clanName ?? "",
      clanSub: source?.clanSub ?? "",
      clanLineage: source?.clanLineage ?? "",
      hasGuarantor: source?.hasGuarantor ?? false,
      guarantorName: source?.guarantorName ?? "",
      guarantorPhone: source?.guarantorPhone ?? "",
      guarantorRelationship: source?.guarantorRelationship ?? "",
      guarantorAddress: source?.guarantorAddress ?? "",
      guarantorIdNumber: source?.guarantorIdNumber ?? "",
      medicalCertificateUrl: source?.medicalCertificateUrl ?? "",
      identityDocUrl: source?.identityDocUrl ?? "",
      identityDocType: (source?.identityDocType ?? undefined) as FormValues["identityDocType"],
      otherAttachments: Array.isArray(source?.otherAttachments) ? source.otherAttachments : [],
    },
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);

    try {
      const studentData = { ...values };
      delete studentData.profileImage;
      // Coerce empty strings to null for optional URLs
      if (studentData.medicalCertificateUrl === "") studentData.medicalCertificateUrl = undefined;
      if (studentData.identityDocUrl === "") studentData.identityDocUrl = undefined;
      if (String(studentData.identityDocType ?? "").trim() === "") delete (studentData as Record<string, unknown>).identityDocType;
      const others = Array.isArray(studentData.otherAttachments) ? studentData.otherAttachments.filter((a) => a?.label?.trim() && a?.url?.trim()) : [];
      (studentData as Record<string, unknown>).otherAttachments = others.length ? others : undefined;

      const response = student
        ? await axios.patch(`${API}/admin/student/${student.id}`, studentData)
        : await axios.post(`${API}/admin/student`, studentData);
      
      // If we have an image, upload it in a separate request
      if (values.profileImage) {
        let studentId;
        
        if (student) {
          // Update flow - we already have the student ID
          studentId = student.id;
        } else {
          // Creation flow - get the ID from the response
          // Handle both array and single object responses
          studentId = Array.isArray(response.data) 
            ? response.data[0]?.id   // If array (multiple students created)
            : response.data?.id;     // If single object
        }
        
        if (studentId) {
          await axios.post(`${API}/admin/student/${studentId}/upload-image`, {
            image: values.profileImage
          });
        } else {
          console.error("Failed to get student ID for image upload");
          toast.error(toastMessage(formT.common.error));
        }
      }
      
      queryClient.invalidateQueries({ queryKey: ["student"] });
      router.refresh();
      toast.success(toastMessage(student ? formT.student.updateSuccess : formT.student.createSuccess));
      router.push(pathForAdminInstitution(institutionSlug, "/student"));
    } catch (error: unknown) {
      toast.error(parseApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const isUpdate = !!student;

  return (
    <>
      <div className="mb-8 max-w-4xl mx-auto flex justify-between items-center">
        <button
          onClick={() => router.back()}
          className="group flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg px-4 py-2.5 shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 transform group-hover:-translate-x-2 transition-transform duration-300 ease-out"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="font-semibold"><BilingualText {...formT.fields.backToStudents} as="span" /></span>
        </button>

        {!isUpdate && (
          <Link
            href={pathForAdminInstitution(institutionSlug, "/student/import")}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 ease-in-out flex items-center space-x-2"
          >
            <Upload className="h-5 w-5" />
            <span><BilingualText {...formT.fields.importFromExcel} as="span" /></span>
          </Link>
        )}
      </div>

      <Card className="max-w-4xl mx-auto my-8 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] border-0 overflow-hidden transition-all duration-500 hover:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] rounded-xl">
        <div className="h-3 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-gradient-x"></div>
        <CardHeader className="pb-8 pt-10 bg-gradient-to-br from-white to-gray-50">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-xl transform transition-transform hover:scale-105 duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700">
              {student ? <BilingualText {...formT.student.editProfileTitle} as="span" /> : <BilingualText {...formT.student.createNewTitle} as="span" />}
            </CardTitle>
          </div>
          <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
            {student ? <BilingualText {...formT.fields.updateDetailsStudent} as="span" /> : <BilingualText {...formT.fields.addNewStudentDesc} as="span" />}
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-10 px-10">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-7">
              <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <BilingualText {...formT.formSections.personalInfo} as="span" />
                </h3>
                
                {/* Student Photo Upload */}
                <div className="mb-6 flex justify-center">
                  <ImageUpload 
                    control={form.control} 
                    defaultImage={student?.profilePicture || null}
                    label={isUpdate ? formT.fields.updateProfilePicture.en : formT.fields.addProfilePicture.en} 
                  />
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.firstName} as="span" /></FormLabel>
                    <FormControl>
                    <Input
                      {...field}
                      placeholder={formT.fields.enterFirstName.ar}
                      className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                    />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.lastName} as="span" /></FormLabel>
                    <FormControl>
                    <Input
                      {...field}
                      placeholder={formT.fields.enterLastName.ar}
                      className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                    />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="dateOfBirth"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.dateOfBirth} as="span" /></FormLabel>
                    <FormControl>
                    <Input
                      {...field}
                      value={field.value ? new Date(field.value).toISOString().split("T")[0] : ""}
                      onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}     
                      type="date"
                      className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                    />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.gender} as="span" /></FormLabel>
                    <Select
                    onValueChange={field.onChange}
                    value={field.value === "Male" || field.value === "Female" ? field.value : undefined}
                    >
                    <FormControl>
                      <SelectTrigger className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg">
                      <SelectValue placeholder={formT.fields.selectGender.ar} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Male"><BilingualText {...formT.fields.male} as="span" /></SelectItem>
                      <SelectItem value="Female"><BilingualText {...formT.fields.female} as="span" /></SelectItem>
                    </SelectContent>
                    </Select>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <BilingualText {...formT.fields.contactEnrollmentInfo} as="span" />
                </h3>

                <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.address} as="span" /></FormLabel>
                    <FormControl>
                    <Input
                      {...field}
                      placeholder={formT.fields.enterAddress.ar}
                      className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                    />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="admissionDate"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.admissionDate} as="span" /></FormLabel>
                    <FormControl>
                    <Input
                      {...field}
                      value={field.value ? new Date(field.value).toISOString().split("T")[0] : ""}
                      onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}     
                      type="date"
                      className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                    />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />
                </div>

                <div className="grid gap-6 sm:grid-cols-2 mt-6">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.phoneNumber} as="span" /></FormLabel>
                    <FormControl>
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      placeholder={formT.fields.phone.ar}
                      className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                    />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.email} as="span" /></FormLabel>
                    <FormControl>
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      placeholder={formT.fields.email.ar}
                      type="email"
                      className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                    />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />
                </div>
              </div>

              <AddressSection control={form.control} />
              <ClanSection control={form.control} />

              <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm transform transition-all duration-300 hover:shadow-xl hover:border-indigo-100">
                <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <BilingualText {...formT.formSections.parentInformation} as="span" />
                </h3>
                
                <div className="mt-4">
                <FormField
                  name="parentId"
                  control={form.control}
                  render={({ field }) => (
                  <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                    <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.parentAssociation} as="span" /></FormLabel>
                    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                    <ParentId control={form.control} />
                    </div>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                  )}
                />
                </div>
              </div>

              <GuarantorSection control={form.control} />
              <AttachmentSection control={form.control} setValue={form.setValue as (name: string, value: unknown, options?: { shouldDirty?: boolean }) => void} />
              </div>

              <div className="flex justify-end mt-10">
              <Button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center px-8 py-6 rounded-xl text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                disabled={loading}
              >
                {loading ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5 mr-3" />
                  <BilingualText {...(isUpdate ? formT.student.updating : formT.student.creating)} as="span" />
                </>
                ) : isUpdate ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <BilingualText {...formT.student.updateButton} as="span" />
                </>
                ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <BilingualText {...formT.student.createButton} as="span" />
                </>
                )}
              </Button>
              </div>
            </form>
            </Form>
        </CardContent>
      </Card>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
            borderRadius: '10px',
            padding: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: 'white',
            },
            style: {
              border: '1px solid #10B981',
              padding: '16px',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: 'white',
            },
            style: {
              border: '1px solid #EF4444',
              padding: '16px',
            },
          },
        }}
      />
    </>
  );
};

export default StudentRegisterForm;
