"use client";

import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Control } from "react-hook-form";
import { BilingualText } from "@/components/ui/BilingualText";
import { t } from "@/lib/i18n/forms";

const sectionIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

interface AddressSectionProps {
  control: Control<any>;
  prefix?: string;
}

export function AddressSection({ control, prefix = "" }: AddressSectionProps) {
  const region = prefix ? `${prefix}.addressRegion` : "addressRegion";
  const district = prefix ? `${prefix}.addressDistrict` : "addressDistrict";
  const neighborhood = prefix ? `${prefix}.addressNeighborhood` : "addressNeighborhood";

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
        <div className="p-2 bg-indigo-100 rounded-lg mr-3">{sectionIcon}</div>
        <BilingualText {...t.formSections.addressDetails} as="span" />
      </h3>
      <div className="grid gap-6 sm:grid-cols-3">
        <FormField
          control={control}
          name={region}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...t.fields.region} as="span" /></FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} placeholder={t.fields.region.ar} className="rounded-lg h-12" />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={district}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...t.fields.district} as="span" /></FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} placeholder={t.fields.district.ar} className="rounded-lg h-12" />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={neighborhood}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...t.fields.neighborhood} as="span" /></FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} placeholder={t.fields.neighborhood.ar} className="rounded-lg h-12" />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
