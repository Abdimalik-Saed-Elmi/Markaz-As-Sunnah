"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, GraduationCap, LayoutDashboard } from "lucide-react";

const colors = {
  navy: "#1D3B6C",
  navyLight: "#2A4A7A",
  green: "#2E7D32",
  greenLight: "#4CAF50",
  greenBright: "#81C784",
  cream: "#F5F7FA",
  white: "#FFFFFF",
  textOnNavy: "rgba(255,255,255,0.95)",
  textMuted: "#5C6B7A",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="w-full border-b border-gray-200/80 bg-white/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Markaz As-Sunnah" width={40} height={40} className="rounded-lg" />
            <span className="text-lg font-semibold tracking-tight" style={{ color: colors.navy }}>
              Markaz As-Sunnah
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <Link href="/auth/sign-in">
              <Button variant="ghost" className="font-medium" style={{ color: colors.navy }}>
                Sign in
              </Button>
            </Link>
            <Link href="/auth/sign-in">
              <Button
                className="font-semibold text-white shadow-md hover:opacity-95 transition-all"
                style={{ backgroundColor: colors.green }}
              >
                Get Started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative flex-1 flex flex-col items-center justify-center px-4 py-16 sm:py-24 overflow-hidden"
        style={{ backgroundColor: colors.cream }}
      >
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle at 2px 2px, #1D3B6C 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight"
            style={{ color: colors.navy }}
          >
            School Management
            <br />
            <span style={{ color: colors.green }}>Made Simple</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl max-w-xl mx-auto" style={{ color: colors.textMuted }}>
            Markaz As-Sunnah – مركز السنة. Manage students, teachers, classes, and academics in one place. Book and Sunnah upon the understanding of the Pious Predecessors.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/sign-in">
              <Button
                size="lg"
                className="text-base font-semibold px-8 py-6 rounded-xl shadow-lg hover:opacity-95 transition-all"
                style={{ backgroundColor: colors.green, color: colors.white }}
              >
                Get Started
              </Button>
            </Link>
            <Link href="/auth/sign-in">
              <Button
                size="lg"
                variant="outline"
                className="text-base font-semibold px-8 py-6 rounded-xl border-2"
                style={{ borderColor: colors.navy, color: colors.navy }}
              >
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section
        className="border-t border-gray-200/80 py-12 px-4"
        style={{ backgroundColor: colors.white }}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex flex-col items-center text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: `${colors.green}18` }}
            >
              <Users className="w-7 h-7" style={{ color: colors.green }} />
            </div>
            <h3 className="font-semibold text-gray-900">Students & Teachers</h3>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>
              Profiles, ID cards, and records in one place.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: `${colors.green}18` }}
            >
              <GraduationCap className="w-7 h-7" style={{ color: colors.green }} />
            </div>
            <h3 className="font-semibold text-gray-900">Classes & Grades</h3>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>
              Organize classrooms and academic levels.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: `${colors.green}18` }}
            >
              <BookOpen className="w-7 h-7" style={{ color: colors.green }} />
            </div>
            <h3 className="font-semibold text-gray-900">Academics</h3>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>
              Exams, results, and attendance tracking.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ backgroundColor: `${colors.green}18` }}
            >
              <LayoutDashboard className="w-7 h-7" style={{ color: colors.green }} />
            </div>
            <h3 className="font-semibold text-gray-900">Dashboard</h3>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>
              Role-based access for admin and staff.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="relative py-14 px-4"
        style={{ backgroundColor: colors.navy }}
      >
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: colors.textOnNavy }}>
            Ready to get started?
          </h2>
          <p className="mt-2 text-sm opacity-90" style={{ color: colors.textOnNavy }}>
            Sign in or contact your administrator for access.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/auth/sign-in">
              <Button
                className="font-semibold text-white shadow-md hover:opacity-95"
                style={{ backgroundColor: colors.green }}
              >
                Get Started
              </Button>
            </Link>
            <Link href="/auth/sign-in">
              <Button
                variant="outline"
                className="font-semibold border-2 border-white/60 bg-transparent hover:bg-white/10"
                style={{ color: colors.textOnNavy }}
              >
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-6 px-4 border-t text-center text-sm" style={{ color: colors.textMuted }}>
        © {new Date().getFullYear()} Markaz As-Sunnah. All rights reserved.
      </footer>
    </div>
  );
}
