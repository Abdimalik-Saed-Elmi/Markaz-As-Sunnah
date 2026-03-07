'use client';

import React from 'react';
import Image from 'next/image';

const SCHOOL_NAME = 'RIDWAN FOUNDATION';
const CARD_ACCENT = '#3b82f6';
const SCHOOL_LOGO = '/logo.jpeg';

function formatStaffId(teacher: { id: string; hireDate: Date | string }): string {
  const year = new Date(teacher.hireDate).getFullYear();
  const shortId = String(teacher.id).replace(/-/g, '').slice(-6).toUpperCase();
  return `STF-${year}-${shortId}`;
}

function formatTitle(employmentType: string): string {
  const map: Record<string, string> = {
    fullTime: 'Full-Time Teacher',
    partTime: 'Part-Time Teacher',
    substitute: 'Substitute Teacher',
    specialNeeds: 'Special Needs Teacher',
  };
  return map[employmentType] ?? employmentType;
}

function formatExpires(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Dynamic teacher shape – card only displays core fields; accepts full teacher object */
export interface TeacherIdCardTeacher {
  id: string;
  firstName: string;
  lastName: string;
  hireDate: Date | string;
  employmentType: string;
  profilePicture?: string | null;
  [key: string]: unknown;
}

interface TeacherIdCardProps {
  teacher: TeacherIdCardTeacher;
  verificationUrl?: string;
  className?: string;
}

function highResPhotoUrl(teacher: TeacherIdCardTeacher): string {
  const raw = teacher.profilePicture;
  if (!raw) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.firstName + ' ' + teacher.lastName)}&background=1e293b&color=fff&size=512&bold=true`;
  }
  if (raw.includes('res.cloudinary.com') && raw.includes('/upload/')) {
    return raw.replace('/upload/', '/upload/w_512,h_512,c_fill,g_face/');
  }
  return raw;
}

export default function TeacherIdCard({ teacher, verificationUrl, className = '' }: TeacherIdCardProps) {
  const staffId = formatStaffId(teacher);
  const expires = formatExpires();
  const title = formatTitle(teacher.employmentType);
  const fullName = `${teacher.firstName} ${teacher.lastName}`;
  const photoUrl = highResPhotoUrl(teacher);
  const qrData = verificationUrl ?? (typeof window !== 'undefined' ? `${window.location.origin}/dashboard/admin/teacher/profile/${teacher.id}` : '');
  const qrImageUrl = qrData
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`
    : '';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-700 shadow-2xl flex ${className}`}
      style={{
        width: '500px',
        height: '300px',
        backgroundColor: '#1e293b',
        backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.05) 1px, transparent 0)',
        backgroundSize: '24px 24px',
      }}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute w-80 h-80 -bottom-40 -right-20 rotate-45"
          style={{ background: 'rgba(255, 255, 255, 0.03)' }}
        />
      </div>

      <div
        className="w-4 h-full shrink-0 relative z-10"
        style={{ backgroundColor: CARD_ACCENT }}
      />

      <div className="flex-1 p-8 relative z-10 flex flex-col min-w-0">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden bg-white">
              <Image
                src={SCHOOL_LOGO}
                alt={SCHOOL_NAME}
                width={40}
                height={40}
                className="object-contain"
              />
            </div>
            <div>
              <h4 className="text-white font-bold tracking-[0.15em] text-xs uppercase leading-none">
                {SCHOOL_NAME}
              </h4>
              <span className="text-[10px] text-slate-400 tracking-wider">OFFICIAL STAFF ID</span>
            </div>
          </div>
          {qrImageUrl ? (
            <div className="bg-white p-1.5 rounded-lg shrink-0">
              <img
                src={qrImageUrl}
                alt="Verification QR Code"
                className="w-12 h-12"
                width={48}
                height={48}
              />
            </div>
          ) : (
            <div className="w-12 h-12 bg-white/10 rounded-lg shrink-0 flex items-center justify-center">
              <span className="text-[8px] text-slate-400">QR</span>
            </div>
          )}
        </div>

        <div className="flex gap-8 mt-auto items-end">
          <div
            className="w-28 h-28 shrink-0 rounded-xl border-2 p-1"
            style={{ borderColor: CARD_ACCENT }}
          >
            <img
              key={teacher.profilePicture ?? 'id-photo'}
              src={photoUrl}
              alt={`${fullName} portrait`}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
          <div className="flex-1 pb-2 min-w-0">
            <h3 className="text-2xl font-bold text-white leading-tight truncate">
              {fullName}
            </h3>
            <p
              className="text-sm font-medium mb-4"
              style={{ color: CARD_ACCENT }}
            >
              {title}
            </p>
            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">ID Number</p>
                <p className="text-sm font-mono text-white truncate">{staffId}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">Expires</p>
                <p className="text-sm font-mono text-white">{expires}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
