"use client";
import { z } from "zod";
import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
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
import { Loader2, Upload, Plus } from "lucide-react";
import { Teacher } from "@prisma/client";
import { useQueryClient } from "@tanstack/react-query";
import { teacherSchema } from "@/app/validationSchema/teacherSchema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { parseApiError } from "@/lib/parseApiError";
import { registrationOptionalDefaults } from "@/lib/registrationFormDefaults";
import { AddressSection } from "@/app/dashboard/admin/_components/registration/AddressSection";
import { ClanSection } from "@/app/dashboard/admin/_components/registration/ClanSection";
import { GuarantorSection } from "@/app/dashboard/admin/_components/registration/GuarantorSection";
import { AttachmentSection } from "@/app/dashboard/admin/_components/registration/AttachmentSection";
import { BilingualText } from "@/components/ui/BilingualText";
import { t as formT, toastMessage } from "@/lib/i18n/forms";

/** Optional registration fields that may come from API but are not on Prisma Teacher type */
type TeacherRegistrationExtras = {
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
  profilePicture?: string | null;
  profilePictureId?: string | null;
};

const TeacherRegisterForm = ({ teacher }: { teacher?: Teacher }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const source = teacher as (Teacher & TeacherRegistrationExtras) | undefined;

  const form = useForm<z.infer<typeof teacherSchema>>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      firstName: source?.firstName ?? "",
      lastName: source?.lastName ?? "",
      dateOfBirth: source?.dateOfBirth ? new Date(source.dateOfBirth) : undefined,
      gender: source?.gender ?? "",
      address: source?.address ?? "",
      phone: source?.phone ?? "",
      email: source?.email ?? "",
      employmentType: source?.employmentType ?? "fullTime",
      hireDate: source?.hireDate ? new Date(source.hireDate) : new Date(),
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
      identityDocType: (source?.identityDocType ?? undefined) as z.infer<typeof teacherSchema>["identityDocType"],
      otherAttachments: Array.isArray(source?.otherAttachments) ? source.otherAttachments : [],
      profileImage: (source?.profilePicture ?? null) as string | null,
    },
  });

  const onSubmit = async (values: z.infer<typeof teacherSchema>) => {
    setLoading(true);
    const payload = { ...values };
    delete (payload as Record<string, unknown>).profileImage;
    if (payload.medicalCertificateUrl === "") payload.medicalCertificateUrl = undefined;
    if (payload.identityDocUrl === "") payload.identityDocUrl = undefined;
    if (String(payload.identityDocType ?? "").trim() === "") delete (payload as Record<string, unknown>).identityDocType;
    const others = Array.isArray(payload.otherAttachments) ? payload.otherAttachments.filter((a) => a?.label?.trim() && a?.url?.trim()) : [];
    (payload as Record<string, unknown>).otherAttachments = others.length ? others : undefined;
    try {
      const response = teacher
        ? await axios.patch(`${API}/admin/teacher/${teacher.id}`, payload)
        : await axios.post(`${API}/admin/teacher`, payload);

      // Upload profile picture the same way as StudentRegisterForm
      if (values.profileImage) {
        let teacherId: string | undefined;
        if (teacher) {
          teacherId = teacher.id;
        } else {
          const data = response?.data;
          teacherId = Array.isArray(data) ? data[0]?.id : data?.id;
        }
        if (teacherId) {
          try {
            await axios.post(`${API}/admin/teacher/${teacherId}/upload-image`, {
              image: values.profileImage,
            });
          } catch (uploadErr) {
            console.error("Failed to upload teacher image", uploadErr);
            toast.error(toastMessage(formT.common.error));
          }
        } else {
          console.error("Failed to get teacher ID for image upload");
          toast.error(toastMessage(formT.common.error));
        }
      }

      queryClient.invalidateQueries({ queryKey: ["teacher"] });
      router.refresh();
      toast.success(toastMessage(teacher ? formT.teacher.updateSuccess : formT.teacher.createSuccess));
      router.push("/dashboard/admin/teacher");
    } catch (error: unknown) {
      toast.error(parseApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const isUpdate = !!teacher;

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
          <span className="font-semibold"><BilingualText {...formT.fields.backToTeachers} as="span" /></span>
        </button>

        {!isUpdate && (
          <Link
            href="/dashboard/admin/teacher/import"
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
              {teacher ? <BilingualText {...formT.teacher.editProfileTitle} as="span" /> : <BilingualText {...formT.teacher.createNewTitle} as="span" />}
            </CardTitle>
          </div>
          <CardDescription className="text-gray-600 mt-3 ml-14 text-lg">
            {teacher ? <BilingualText {...formT.fields.updateDetailsTeacher} as="span" /> : <BilingualText {...formT.fields.addNewTeacherDesc} as="span" />}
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

                  {/* Profile Picture - matching reference design */}
                  <Controller
                    name="profileImage"
                    control={form.control}
                    render={({ field: { onChange, value } }) => (
                      <div className="flex flex-col items-center mb-6">
                        <p className="text-gray-700 dark:text-gray-300 font-medium mb-3">
                          <BilingualText {...formT.fields.addProfilePicture} as="span" />
                        </p>
                        <button
                          type="button"
                          onClick={() => document.getElementById("teacher-profile-photo")?.click()}
                          className="w-40 h-40 rounded-full overflow-hidden border-0 flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                          {value ? (
                            <img src={value} alt="Profile" className="w-full h-full object-cover" />
                          ) : (
                            <Plus className="w-14 h-14 text-white" strokeWidth={2.5} />
                          )}
                        </button>
                        <input
                          id="teacher-profile-photo"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file || !file.type.startsWith("image/")) return;
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error("Image must be under 5MB");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => onChange(reader.result as string);
                            reader.readAsDataURL(file);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          className="mt-4 gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-gray-700"
                          onClick={() => document.getElementById("teacher-profile-photo")?.click()}
                        >
                          <Upload className="w-4 h-4" />
                          <BilingualText {...formT.fields.uploadPhoto} as="span" />
                        </Button>
                      </div>
                    )}
                  />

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
                              value={field.value ?? ""}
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
                              value={field.value ?? ""}
                              placeholder={formT.fields.enterLastName.ar}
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
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel><BilingualText {...formT.fields.dateOfBirth} as="span" /></FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="date"
                              value={field.value ? new Date(field.value).toISOString().split("T")[0] : ""}
                              onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.gender} as="span" /></FormLabel>
                          <Select onValueChange={field.onChange} value={field.value === "Male" || field.value === "Female" ? field.value : undefined}>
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

                  <div className="mt-6">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.address} as="span" /></FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder={formT.fields.enterAddress.ar}
                              className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                            />
                          </FormControl>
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
                    <BilingualText {...formT.fields.contactEmploymentInfo} as="span" />
                  </h3>

                  <div className="grid gap-6 sm:grid-cols-2">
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
                              className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
                              type="email"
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
                      name="employmentType"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.employmentType} as="span" /></FormLabel>
                          <Select onValueChange={field.onChange} value={field.value ?? undefined}>
                            <FormControl>
                              <SelectTrigger className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg">
                                <SelectValue placeholder={formT.fields.selectEmploymentType.ar} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="fullTime"><BilingualText {...formT.fields.fullTime} as="span" /></SelectItem>
                              <SelectItem value="partTime"><BilingualText {...formT.fields.partTime} as="span" /></SelectItem>
                              <SelectItem value="substitute"><BilingualText {...formT.fields.substitute} as="span" /></SelectItem>
                              <SelectItem value="specialNeeds"><BilingualText {...formT.fields.specialNeeds} as="span" /></SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-red-500" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="hireDate"
                      render={({ field }) => (
                        <FormItem className="transition-all duration-300 ease-in-out transform hover:scale-[1.02] group">
                          <FormLabel className="text-gray-700 font-medium group-hover:text-indigo-600 transition-colors duration-200"><BilingualText {...formT.fields.hireDate} as="span" /></FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="date"
                              value={field.value ? new Date(field.value).toISOString().split("T")[0] : ""}
                              onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}                              className="focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm h-12 text-lg"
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
                      <BilingualText {...(isUpdate ? formT.teacher.updating : formT.teacher.creating)} as="span" />
                    </>
                  ) : isUpdate ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <BilingualText {...formT.teacher.updateButton} as="span" />
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      <BilingualText {...formT.teacher.createButton} as="span" />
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

export default TeacherRegisterForm;
