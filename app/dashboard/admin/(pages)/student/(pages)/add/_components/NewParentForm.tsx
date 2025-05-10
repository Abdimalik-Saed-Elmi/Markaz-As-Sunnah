"use client"
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createParentSchema } from '@/app/validationSchema/parentSchema';
import {  FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
const NewParentForm = ({ onSubmit }: {onSubmit: any}) => {
  const form = useForm({
    resolver: zodResolver(createParentSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
    },
  });

  const handleSubmit = async (data: any) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <FormItem>
      <FormLabel>Create New Parent</FormLabel>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="firstName"
          render={({ field }) => (
            <input {...field} placeholder="First Name" className="input" />
          )}
        />
        <FormField
          control={form.control}
          name="lastName"
          render={({ field }) => (
            <input {...field} placeholder="Last Name" className="input" />
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <input {...field} placeholder="Email" type="email" className="input" />
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <input {...field} placeholder="Phone" type="tel" className="input" />
          )}
        />
        <Button type="submit" className="bg-blue-600 text-white">Create Parent</Button>
        <FormMessage />
      </form>
    </FormItem>
  );
};

export default NewParentForm;