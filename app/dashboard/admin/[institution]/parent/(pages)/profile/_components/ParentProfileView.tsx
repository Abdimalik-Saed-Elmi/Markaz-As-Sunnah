"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Parent } from "@prisma/client";

const orNotProvided = (v: string | null | undefined) =>
  v != null && v !== "" ? v : "Not provided";

export default function ParentProfileView({ parent }: { parent: Parent }) {
  const students = (parent as Parent & { students?: { id: string; firstName: string; lastName: string }[] }).students;

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6 bg-gray-50 rounded-lg shadow-lg">
      <div className="md:w-1/3 space-y-6">
        <Card className="bg-white overflow-hidden">
          <div className="relative h-32 bg-gradient-to-r from-blue-500 to-purple-600">
            <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(parent.firstName + " " + parent.lastName)}&background=random&size=128`}
                alt="Parent"
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
              />
            </div>
          </div>
          <CardContent className="pt-20 pb-6">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold text-gray-800">
                {parent.firstName} {parent.lastName}
              </h2>
              <div className="space-y-2 pt-4 border-t">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-gray-600">{orNotProvided(parent.phone)}</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-gray-600">{orNotProvided(parent.email)}</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-gray-600">Occupation: {orNotProvided(parent.occupation)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="md:w-2/3">
        <Card className="bg-white">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
            <CardTitle className="text-md font-bold text-gray-800">Linked Students</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {students && students.length > 0 ? (
              <ul className="space-y-2">
                {students.map((s) => (
                  <li key={s.id} className="flex justify-between items-center py-2 border-b last:border-0">
                    <span className="font-medium">{s.firstName} {s.lastName}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No students linked.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
