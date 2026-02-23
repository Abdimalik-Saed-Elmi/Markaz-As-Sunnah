"use client";

import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Control } from "react-hook-form";
import { BilingualText } from "@/components/ui/BilingualText";
import { t } from "@/lib/i18n/forms";

const sectionIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

interface ClanSectionProps {
  control: Control<any>;
  prefix?: string;
}

export function ClanSection({ control, prefix = "" }: ClanSectionProps) {
  const clanName = prefix ? `${prefix}.clanName` : "clanName";
  const clanSub = prefix ? `${prefix}.clanSub` : "clanSub";
  const clanLineage = prefix ? `${prefix}.clanLineage` : "clanLineage";

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-7 rounded-2xl border border-gray-100 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
        <div className="p-2 bg-indigo-100 rounded-lg mr-3">{sectionIcon}</div>
        <BilingualText {...t.formSections.clanDetails} as="span" />
      </h3>
      <div className="grid gap-6 sm:grid-cols-3">
        <FormField
          control={control}
          name={clanName}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...t.fields.clan} as="span" /></FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} placeholder={t.fields.clan.ar} className="rounded-lg h-12" />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={clanSub}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...t.fields.subClan} as="span" /></FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} placeholder={t.fields.subClan.ar} className="rounded-lg h-12" />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={clanLineage}
          render={({ field }) => (
            <FormItem>
              <FormLabel><BilingualText {...t.fields.lineage} as="span" /></FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} placeholder={t.fields.lineage.ar} className="rounded-lg h-12" />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
