"use client";

import { useWatch } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Control } from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import { BilingualText } from "@/components/ui/BilingualText";
import { t } from "@/lib/i18n/forms";

const sectionIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

interface GuarantorSectionProps {
  control: Control<any>;
  prefix?: string;
}

export function GuarantorSection({ control, prefix = "" }: GuarantorSectionProps) {
  const hasGuarantor = prefix ? `${prefix}.hasGuarantor` : "hasGuarantor";
  const guarantorName = prefix ? `${prefix}.guarantorName` : "guarantorName";
  const guarantorPhone = prefix ? `${prefix}.guarantorPhone` : "guarantorPhone";
  const guarantorRelationship = prefix ? `${prefix}.guarantorRelationship` : "guarantorRelationship";
  const guarantorAddress = prefix ? `${prefix}.guarantorAddress` : "guarantorAddress";
  const guarantorIdNumber = prefix ? `${prefix}.guarantorIdNumber` : "guarantorIdNumber";

  const showGuarantorFields = useWatch({ control, name: hasGuarantor, defaultValue: false });

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
        <div className="p-2 bg-indigo-100 rounded-lg mr-3">{sectionIcon}</div>
        <BilingualText {...t.formSections.guarantorInfo} as="span" />
      </h3>
      <FormField
        control={control}
        name={hasGuarantor}
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
            <FormLabel className="text-base"><BilingualText {...t.fields.addGuarantor} as="span" /></FormLabel>
            <FormControl>
              <Switch checked={!!field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />
      {showGuarantorFields ? (
            <div className="grid gap-6 sm:grid-cols-2 mt-6 space-y-6">
              <FormField
                control={control}
                name={guarantorName}
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel><BilingualText {...t.fields.guarantorName} as="span" /></FormLabel>
                    <FormControl>
                      <Input {...f} value={f.value ?? ""} placeholder={t.fields.fullName.ar} className="rounded-lg h-12" />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={guarantorPhone}
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel><BilingualText {...t.fields.guarantorPhone} as="span" /></FormLabel>
                    <FormControl>
                      <Input {...f} value={f.value ?? ""} placeholder={t.fields.phone.ar} className="rounded-lg h-12" />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={guarantorRelationship}
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel><BilingualText {...t.fields.relationship} as="span" /></FormLabel>
                    <FormControl>
                      <Input {...f} value={f.value ?? ""} placeholder={t.fields.relationshipPlaceholder.ar} className="rounded-lg h-12" />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={guarantorIdNumber}
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel><BilingualText {...t.fields.idNumber} as="span" /></FormLabel>
                    <FormControl>
                      <Input {...f} value={f.value ?? ""} placeholder={t.fields.idNumber.ar} className="rounded-lg h-12" />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={guarantorAddress}
                render={({ field: f }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel><BilingualText {...t.fields.guarantorAddress} as="span" /></FormLabel>
                    <FormControl>
                      <Input {...f} value={f.value ?? ""} placeholder={t.fields.address.ar} className="rounded-lg h-12" />
                    </FormControl>
                    <FormMessage className="text-red-500" />
                  </FormItem>
                )}
              />
            </div>
      ) : null}
    </div>
  );
}
