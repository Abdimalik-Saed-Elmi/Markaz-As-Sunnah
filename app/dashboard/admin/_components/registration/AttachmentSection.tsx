"use client";

import { useState, useRef } from "react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Control } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import { BilingualText } from "@/components/ui/BilingualText";
import { t as formT, toastMessage } from "@/lib/i18n/forms";

const ID_TYPES = [
  { value: "PASSPORT", ...formT.fields.passport },
  { value: "NATIONAL_ID", ...formT.fields.nationalId },
  { value: "DRIVING_LICENSE", ...formT.fields.drivingLicense },
  { value: "OTHER", ...formT.fields.other },
] as const;

const ACCEPT = "image/jpeg,image/png,image/gif,image/webp,application/pdf";

interface AttachmentSectionProps {
  control: Control<any>;
  prefix?: string;
  onUploadNotConfigured?: () => void;
}

export function AttachmentSection({ control, prefix = "", onUploadNotConfigured }: AttachmentSectionProps) {
  const [medicalFileName, setMedicalFileName] = useState<string>("");
  const [identityFileName, setIdentityFileName] = useState<string>("");
  const [uploadingMedical, setUploadingMedical] = useState(false);
  const [uploadingIdentity, setUploadingIdentity] = useState(false);
  const medicalInputRef = useRef<HTMLInputElement>(null);
  const identityInputRef = useRef<HTMLInputElement>(null);

  const medicalUrlName = prefix ? `${prefix}.medicalCertificateUrl` : "medicalCertificateUrl";
  const identityUrlName = prefix ? `${prefix}.identityDocUrl` : "identityDocUrl";
  const identityTypeName = prefix ? `${prefix}.identityDocType` : "identityDocType";

  const uploadFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) {
      if (data?.error === "Upload not configured") {
        onUploadNotConfigured?.();
        toast.error(toastMessage(formT.fields.uploadNotConfigured));
      } else {
        toast.error(data?.error || toastMessage(formT.fields.uploadFailed));
      }
      return null;
    }
    if (data.ok && data.url) return data.url;
    return null;
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
        <div className="p-2 bg-indigo-100 rounded-lg mr-3">
          <FileText className="h-6 w-6 text-indigo-600" />
        </div>
        <BilingualText {...formT.fields.attachmentsOptional} as="span" />
      </h3>

      <div className="space-y-6">
        <FormField
          control={control}
          name={medicalUrlName}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...formT.fields.medicalCertificate} as="span" /></FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <input
                    ref={medicalInputRef}
                    type="file"
                    accept={ACCEPT}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingMedical(true);
                      const url = await uploadFile(file);
                      setUploadingMedical(false);
                      if (url) {
                        field.onChange(url);
                        setMedicalFileName(file.name);
                      }
                      e.target.value = "";
                    }}
                  />
                  {field.value ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-gray-600 truncate max-w-[200px]">
                        {medicalFileName || formT.fields.fileAttached.en}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          field.onChange("");
                          setMedicalFileName("");
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingMedical}
                      onClick={() => medicalInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {uploadingMedical ? formT.common.uploading.en : formT.fields.uploadPDFOrImage.en}
                    </Button>
                  )}
                </div>
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={identityTypeName}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...formT.fields.identityDocType} as="span" /></FormLabel>
              <Select
                value={field.value ? String(field.value) : undefined}
                onValueChange={(v) => field.onChange(v)}
              >
                <FormControl>
                  <SelectTrigger className="rounded-lg h-12">
                    <SelectValue placeholder={formT.fields.selectIDType.ar} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {ID_TYPES.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <BilingualText en={opt.en} ar={opt.ar} as="span" />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={identityUrlName}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...formT.fields.identityDocument} as="span" /></FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <input
                    ref={identityInputRef}
                    type="file"
                    accept={ACCEPT}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingIdentity(true);
                      const url = await uploadFile(file);
                      setUploadingIdentity(false);
                      if (url) {
                        field.onChange(url);
                        setIdentityFileName(file.name);
                      }
                      e.target.value = "";
                    }}
                  />
                  {field.value ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-gray-600 truncate max-w-[200px]">
                        {identityFileName || formT.fields.fileAttached.en}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          field.onChange("");
                          setIdentityFileName("");
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingIdentity}
                      onClick={() => identityInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {uploadingIdentity ? formT.common.uploading.en : formT.fields.uploadPDFOrImage.en}
                    </Button>
                  )}
                </div>
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
