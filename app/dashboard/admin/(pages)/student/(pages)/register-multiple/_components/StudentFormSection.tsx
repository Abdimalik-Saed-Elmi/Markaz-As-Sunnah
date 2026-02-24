"use client";

import React from "react";
import { Control } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AddressSection } from "@/app/dashboard/admin/_components/registration/AddressSection";
import { ClanSection } from "@/app/dashboard/admin/_components/registration/ClanSection";
import { GuarantorSection } from "@/app/dashboard/admin/_components/registration/GuarantorSection";
import { AttachmentSection } from "@/app/dashboard/admin/_components/registration/AttachmentSection";
import ImageUpload from "@/app/dashboard/admin/(pages)/student/(pages)/add/_components/ImageUpload";
import { BilingualText } from "@/components/ui/BilingualText";
import { t } from "@/lib/i18n/forms";

interface StudentFormSectionProps {
  control: Control<any>;
  setValue?: (name: string, value: unknown, options?: { shouldDirty?: boolean }) => void;
  index: number;
}

const StudentFormSection = ({ control, setValue, index }: StudentFormSectionProps) => {
  const prefix = `students.${index}`;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          control={control}
          name={`${prefix}.firstName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.firstName} as="span" />
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder={t.fields.enterFirstName.en}
                  className="h-10"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}.lastName`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.lastName} as="span" />
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder={t.fields.enterLastName.en}
                  className="h-10"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}.dateOfBirth`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.dateOfBirth} as="span" />
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  type="date"
                  className="h-10"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}.gender`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.gender} as="span" />
              </FormLabel>
              <Select
                onValueChange={field.onChange}
                value={field.value ?? ""}
              >
                <FormControl>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder={t.fields.selectGender.en} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Male">
                    <BilingualText {...t.fields.male} as="span" />
                  </SelectItem>
                  <SelectItem value="Female">
                    <BilingualText {...t.fields.female} as="span" />
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}.address`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.address} as="span" />
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder={t.fields.enterAddress.en}
                  className="h-10"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}.admissionDate`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.admissionDate} as="span" />
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  type="date"
                  className="h-10"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}.phone`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.phone} as="span" /> ({t.common.optional.en})
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder={t.fields.phoneNumber.en}
                  className="h-10"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}.email`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                <BilingualText {...t.fields.email} as="span" /> ({t.common.optional.en})
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  type="email"
                  placeholder="student@example.com"
                  className="h-10"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <AddressSection control={control} prefix={prefix} />
      <ClanSection control={control} prefix={prefix} />
      <GuarantorSection control={control} prefix={prefix} />
      <AttachmentSection control={control} setValue={setValue} prefix={prefix} />
      <ImageUpload
        control={control}
        name={`${prefix}.profileImage`}
        label={t.fields.addProfilePicture.en}
      />
    </div>
  );
};

export default StudentFormSection;
