'use client';

import React from 'react';
import Image from 'next/image';

const SCHOOL_NAME = 'RIDWAN FOUNDATION';
const CARD_ACCENT = '#059669';
const SCHOOL_LOGO = '/logo.jpeg';

function formatStudentId(student: { id: string; studentId?: string | null; admissionDate: Date | string }): string {
  if (student.studentId && student.studentId.trim()) return student.studentId;
  const year = new Date(student.admissionDate).getFullYear();
  const shortId = String(student.id).replace(/-/g, '').slice(-6).toUpperCase();
  return `STD-${year}-${shortId}`;
}

function formatExpires(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function getClassLabel(student: {
  studentClassroom?: Array<{ classroom?: { className?: string; grade?: { gradeName?: string } } }>;
}): string {
  const list = student.studentClassroom;
  if (!list?.length) return 'Student';
  const first = list[0];
  const grade = first?.classroom?.grade?.gradeName;
  const className = first?.classroom?.className;
  if (grade && className) return `${grade} - ${className}`;
  if (grade) return grade;
  if (className) return className;
  return 'Student';
}

export interface StudentIdCardStudent {
  id: string;
  firstName: string;
  lastName: string;
  admissionDate: Date | string;
  studentId?: string | null;
  profilePicture?: string | null;
  studentClassroom?: Array<{ classroom?: { className?: string; grade?: { gradeName?: string } } }>;
  [key: string]: unknown;
}

interface StudentIdCardProps {
  student: StudentIdCardStudent;
  verificationUrl?: string;
  className?: string;
}

function highResPhotoUrl(student: StudentIdCardStudent): string {
  const raw = student.profilePicture;
  if (!raw) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(student.firstName + ' ' + student.lastName)}&background=0d9488&color=fff&size=512&bold=true`;
  }
  if (raw.includes('res.cloudinary.com') && raw.includes('/upload/')) {
    return raw.replace('/upload/', '/upload/w_512,h_512,c_fill,g_face/');
  }
  return raw;
}

export default function StudentIdCard({ student, verificationUrl, className = '' }: StudentIdCardProps) {
  const displayId = formatStudentId(student);
  const expires = formatExpires();
  const classLabel = getClassLabel(student);
  const fullName = `${student.firstName} ${student.lastName}`;
  const photoUrl = highResPhotoUrl(student);
  const qrData =
    verificationUrl ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}/dashboard/admin/student/profile/${student.id}`
      : '');
  const qrImageUrl = qrData
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`
    : '';
  const admitted = new Date(student.admissionDate).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-emerald-800/50 shadow-2xl flex ${className}`}
      style={{
        width: '500px',
        height: '300px',
        backgroundColor: '#0f1c18',
        backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.045) 1px, transparent 0)',
        backgroundSize: '24px 24px',
      }}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute w-80 h-80 -bottom-40 -right-20 rotate-45"
          style={{ background: 'rgba(5, 150, 105, 0.08)' }}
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
              <span className="text-[10px] text-emerald-300/90 tracking-wider font-medium">STUDENT ID</span>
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
              key={student.profilePicture ?? 'id-photo'}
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
              className="text-sm font-medium mb-2"
              style={{ color: CARD_ACCENT }}
            >
              {classLabel}
            </p>
            <p className="text-[10px] text-slate-400 mb-3">Admitted {admitted}</p>
            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">ID Number</p>
                <p className="text-sm font-mono text-white truncate">{displayId}</p>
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
