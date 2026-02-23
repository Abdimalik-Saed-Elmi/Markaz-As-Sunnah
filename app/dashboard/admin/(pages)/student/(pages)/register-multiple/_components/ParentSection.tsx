"use client";
import React from "react";
import { Control, Controller, UseFormSetValue, UseFormClearErrors } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import ExistingParentSelect from "./ExistingParentSelect";

interface ParentSectionProps {
  control: Control<any>;
  setValue: UseFormSetValue<any>;
  clearErrors: UseFormClearErrors<any>;
}

const ParentSection = ({ control, setValue, clearErrors }: ParentSectionProps) => {
  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="parentType"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel className="text-base font-medium">Parent Information</FormLabel>
            <FormControl>
              <RadioGroup
                value={field.value ?? "new"}
                onValueChange={(value) => {
                  field.onChange(value);
                  if (value === "existing") {
                    setValue("parent.firstName", "");
                    setValue("parent.lastName", "");
                    setValue("parent.email", "");
                    setValue("parent.phone", "");
                    setValue("parent.occupation", "");
                    clearErrors("parent");
                  } else {
                    setValue("parentId", "");
                    clearErrors("parentId");
                  }
                }}
                className="flex flex-col space-y-1 sm:flex-row sm:space-y-0 sm:space-x-6"
              >
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <RadioGroupItem value="existing" />
                  </FormControl>
                  <FormLabel className="font-normal cursor-pointer">Existing Parent</FormLabel>
                </FormItem>
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <RadioGroupItem value="new" />
                  </FormControl>
                  <FormLabel className="font-normal cursor-pointer">New Parent</FormLabel>
                </FormItem>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Controller
        control={control}
        name="parentType"
        render={({ field: parentTypeField }) => (
          <>
            {parentTypeField.value === "existing" && (
              <FormField
                control={control}
                name="parentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Parent</FormLabel>
                    <FormControl>
                      <ExistingParentSelect control={control} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {parentTypeField.value === "new" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={control}
                  name="parent.firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          placeholder="Enter first name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="parent.lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          placeholder="Enter last name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="parent.email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          type="email"
                          placeholder="parent@example.com"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="parent.phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          placeholder="Enter phone number"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name="parent.occupation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Occupation (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          placeholder="Enter occupation"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
          </>
        )}
      />
    </div>
  );
};

export default ParentSection;
