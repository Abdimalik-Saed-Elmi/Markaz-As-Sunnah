"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  addressSchema,
  clanSchema,
  guarantorSchema,
  attachmentFieldsSchema,
} from "@/app/validationSchema/sharedRegistration";
import { Form } from "@/components/ui/form";
import StudentFormSection from "./StudentFormSection";
import ParentSection from "./ParentSection";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import axios from "axios";
import { API } from "@/lib/config";
import { Loader2, Plus, Users, UserPlus, Upload } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { registrationOptionalDefaults } from "@/lib/registrationFormDefaults";
import { BilingualText } from "@/components/ui/BilingualText";
import { t as formT, toastMessage } from "@/lib/i18n/forms";
import { useInstitutionSlug } from "@/lib/useInstitutionSlug";
import { pathForAdminInstitution } from "@/lib/institutions";
import type { InstitutionSlug } from "@/lib/institutions";

const multiStudentItemSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    gender: z.string().min(1, "Gender is required"),
    address: z.string().min(1, "Address is required"),
    admissionDate: z.string().min(1, "Admission date is required"),
    phone: z.string().optional(),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    profileImage: z.union([z.string(), z.null()]).optional(),
  })
  .merge(addressSchema)
  .merge(clanSchema)
  .merge(guarantorSchema)
  .merge(attachmentFieldsSchema);

const newParentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email"),
  phone: z.string().min(1, "Phone number is required"),
  occupation: z.string().optional(),
});

const multiStudentSchema = z
  .object({
    students: z
      .array(multiStudentItemSchema)
      .min(1, "At least one student is required"),
    parentType: z.enum(["existing", "new"]),
    parentId: z.string().optional(),
    parent: z
      .object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        occupation: z.string().optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.parentType === "existing") {
      if (!data.parentId || String(data.parentId).trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["parentId"],
          message: "Please select an existing parent.",
        });
      }
    } else if (data.parentType === "new") {
      const result = newParentSchema.safeParse(data.parent);
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          ctx.addIssue({
            ...issue,
            path: ["parent", ...(Array.isArray(issue.path) ? issue.path : [])],
          });
        });
      }
    }
  });

type FormValues = z.infer<typeof multiStudentSchema>;

// Use empty string for dates so server and client render the same (avoids hydration mismatch).
function getDefaultStudent(): FormValues["students"][0] {
  return {
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    admissionDate: "",
    phone: "",
    email: "",
    profileImage: undefined,
    ...registrationOptionalDefaults,
  } as FormValues["students"][0];
}

const MultiStudentRegisterForm = ({
  institutionSlug: institutionSlugProp,
}: {
  institutionSlug?: InstitutionSlug | null;
} = {}) => {
  const router = useRouter();
  const slugFromHook = useInstitutionSlug();
  const institutionSlug = institutionSlugProp ?? slugFromHook;
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(multiStudentSchema),
    defaultValues: {
      students: [getDefaultStudent()],
      parentType: "new",
      parentId: "",
      parent: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        occupation: "",
      },
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "students",
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    try {
      const payload = {
        parentType: data.parentType,
        parentId: data.parentType === "existing" ? (data.parentId ?? "").trim() || undefined : undefined,
        parent: data.parentType === "new" ? data.parent : undefined,
        students: data.students.map(({ profileImage, ...s }) => s),
      };
      const res = await axios.post(
        `${API}/admin/student/register-multiple`,
        payload
      );
      const createdStudents = res.data as { id: string }[];
      for (let i = 0; i < data.students.length; i++) {
        const img = data.students[i].profileImage;
        if (
          img &&
          typeof img === "string" &&
          img.length > 0 &&
          createdStudents[i]?.id
        ) {
          try {
            await axios.post(
              `${API}/admin/student/${createdStudents[i].id}/upload-image`,
              { image: img }
            );
          } catch (uploadErr) {
            console.warn("Profile image upload failed for student index", i, uploadErr);
          }
        }
      }
      toast.success(toastMessage(formT.family.success));
      form.reset({
        students: [getDefaultStudent()],
        parentType: "new",
        parentId: "",
        parent: {
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          occupation: "",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["student"] });
      router.push("/dashboard/admin/student");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      console.error("Error registering students:", error);
      toast.error(
        err?.response?.data?.error ||
          toastMessage(formT.family.error)
      );
    } finally {
      setLoading(false);
    }
  };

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
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span className="font-semibold">
            <BilingualText {...formT.fields.backToStudents} as="span" />
          </span>
        </button>

        <Link
          href={pathForAdminInstitution(institutionSlug, "/student/import")}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 ease-in-out flex items-center space-x-2"
        >
          <Upload className="h-5 w-5" />
          <span>
            <BilingualText {...formT.fields.importFromExcel} as="span" />
          </span>
        </Link>
      </div>

      <Card className="max-w-5xl mx-auto border-0 shadow-xl overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600"></div>
        <CardHeader className="bg-gradient-to-br from-white to-gray-50">
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-3 rounded-xl mr-4 shadow-lg">
              <Users className="h-7 w-7 text-white" />
            </div>
            <div>
              <CardTitle className="text-3xl font-bold text-gray-900">
                <BilingualText {...formT.family.title} as="span" />
              </CardTitle>
              <CardDescription className="text-gray-600 mt-1">
                <BilingualText {...formT.family.description} as="span" />
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg mr-3">
                    <UserPlus className="h-6 w-6 text-purple-600" />
                  </div>
                  <BilingualText {...formT.formSections.parentInformation} as="span" />
                </h3>
                <ParentSection
                  control={form.control}
                  setValue={form.setValue}
                  clearErrors={form.clearErrors}
                />
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                    <Users className="h-6 w-6 text-indigo-600" />
                  </div>
                  <BilingualText {...formT.formSections.studentInformation} as="span" />
                </h3>

                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm relative"
                  >
                    <div className="absolute -top-3 -right-3">
                      {index > 0 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="rounded-full h-8 w-8 p-0"
                          onClick={() => remove(index)}
                        >
                          ✕
                        </Button>
                      )}
                    </div>

                    <h4 className="text-lg font-semibold text-indigo-700 mb-4">
                      <BilingualText {...formT.family.studentN} as="span" /> {index + 1}
                    </h4>
                    <StudentFormSection control={form.control} setValue={form.setValue as (name: string, value: unknown, options?: { shouldDirty?: boolean }) => void} index={index} />
                  </div>
                ))}

                <Button
                  type="button"
                  onClick={() => append(getDefaultStudent())}
                  variant="outline"
                  className="w-full border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50"
                >
                  <Plus className="h-5 w-5 mr-2" />{" "}
                  <BilingualText {...formT.family.addAnother} as="span" />
                </Button>
              </div>

              <div className="flex justify-end mt-8">
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-xl text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-3" />
                      <BilingualText {...formT.family.registering} as="span" />
                    </>
                  ) : (
                    <BilingualText {...formT.family.registerFamily} as="span" />
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  );
};

export default MultiStudentRegisterForm;
