"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  GraduationCap,
  Heart,
  Sparkles,
  Menu,
  Play,
  ChevronRight,
  ChevronLeft,
  CreditCard,
  FileText,
} from "lucide-react";
import { getResources } from "@/lib/resourcesData";
import { useState, useEffect, useCallback } from "react";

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

// Hero background slides – sample images/videos; replace with your own student media
const HERO_SLIDES = [
  { type: "image" as const, id: 1, src: "https://picsum.photos/seed/school1/1920/1080" },
  { type: "image" as const, id: 2, src: "https://picsum.photos/seed/students2/1920/1080" },
  { type: "video" as const, id: 3, videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" },
  { type: "image" as const, id: 4, src: "https://picsum.photos/seed/classroom4/1920/1080" },
  { type: "image" as const, id: 5, src: "https://picsum.photos/seed/learning5/1920/1080" },
  { type: "video" as const, id: 6, videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4" },
];
const HERO_AUTO_ADVANCE_MS = 4000;

// Placeholder student media – replace with real image/video URLs when you have them
const STUDENT_MEDIA = [
  { type: "image" as const, id: 1, label: "Student life" },
  { type: "image" as const, id: 2, label: "Classroom" },
  { type: "video" as const, id: 3, label: "Campus" },
  { type: "image" as const, id: 4, label: "Learning" },
  { type: "image" as const, id: 5, label: "Community" },
  { type: "video" as const, id: 6, label: "Events" },
  { type: "image" as const, id: 7, label: "Our students" },
  { type: "image" as const, id: 8, label: "RIDWAN FOUNDATION" },
  { type: "video" as const, id: 9, label: "Stories" },
  { type: "image" as const, id: 10, label: "Impact" },
];

const NAV_LINKS = [
  { label: "Home", href: "#" },
  { label: "About Us", href: "#about" },
  { label: "Education", href: "#education" },
  { label: "Resources", href: "#resources" },
  { label: "Support", href: "#support" },
];

function HeroSlide({ slide, isActive }: { slide: (typeof HERO_SLIDES)[0]; isActive: boolean }) {
  const gradient = slide.id % 3 === 0
    ? "linear-gradient(135deg, #1D3B6C 0%, #2A4A7A 100%)"
    : slide.id % 3 === 1
      ? "linear-gradient(135deg, #0f172a 0%, #1D3B6C 50%, #2E7D32 100%)"
      : "linear-gradient(135deg, #1D3B6C 0%, #2E7D32 100%)";
  const baseClass = `absolute inset-0 transition-opacity duration-700 ${isActive ? "opacity-100 z-0" : "opacity-0 z-0"}`;
  const animateClass = isActive ? "animate-hero-zoom" : "";

  if (slide.type === "video" && slide.videoUrl) {
    return (
      <div className={baseClass}>
        <video
          src={slide.videoUrl}
          className={`w-full h-full object-cover ${animateClass}`}
          muted
          loop
          playsInline
          autoPlay
        />
      </div>
    );
  }
  if (slide.type === "image" && slide.src) {
    return (
      <div className={baseClass}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={slide.src}
          alt=""
          className={`w-full h-full object-cover ${animateClass}`}
        />
      </div>
    );
  }
  return (
    <div className={baseClass} style={{ background: gradient }}>
      <div className="absolute inset-0 flex items-center justify-center opacity-30">
        {slide.type === "video" ? (
          <Play className="w-24 h-24 text-white/50" />
        ) : (
          <GraduationCap className="w-24 h-24 text-white/40" />
        )}
      </div>
    </div>
  );
}

function HeroSection() {
  const [current, setCurrent] = useState(0);
  const total = HERO_SLIDES.length;

  const go = useCallback((dir: 1 | -1) => {
    setCurrent((c) => (c + dir + total) % total);
  }, [total]);

  useEffect(() => {
    const t = setInterval(() => setCurrent((c) => (c + 1) % total), HERO_AUTO_ADVANCE_MS);
    return () => clearInterval(t);
  }, [total]);

  return (
    <section className="relative min-h-[85vh] flex flex-col items-center justify-center px-4 py-24 sm:py-32 overflow-hidden">
      {/* Background carousel – student pictures/videos */}
      <div className="absolute inset-0">
        {HERO_SLIDES.map((slide, i) => (
          <HeroSlide key={slide.id} slide={slide} isActive={i === current} />
        ))}
      </div>
      {/* Dark overlay so text stays readable */}
      <div
        className="absolute inset-0 z-[1]"
        style={{ background: "linear-gradient(to bottom, rgba(29,59,108,0.75) 0%, rgba(29,59,108,0.85) 100%)" }}
      />
      <div
        className="absolute inset-0 z-[1] opacity-50 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }}
      />

      {/* Left / Right scroll buttons */}
      <button
        type="button"
        onClick={() => go(-1)}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur flex items-center justify-center text-white transition-all border border-white/30"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur flex items-center justify-center text-white transition-all border border-white/30"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Content overlay */}
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <p className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: colors.greenBright }}>
          RIDWAN FOUNDATION – مركز السنة
        </p>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight leading-tight">
          <span style={{ color: colors.textOnNavy }}>Be a </span>
          <span style={{ color: colors.greenBright }}>donor</span>
          <span style={{ color: colors.textOnNavy }}>. Change a life.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed opacity-95" style={{ color: colors.textOnNavy }}>
          Your support sends students to school. One donation helps build education on the Book and the Sunnah for the next generation.
        </p>
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/support/payment">
            <Button
              size="lg"
              className="text-base font-bold px-12 py-6 rounded-xl shadow-xl hover:shadow-2xl hover:opacity-95 transition-all duration-200 flex items-center gap-2"
              style={{ backgroundColor: colors.green, color: colors.white }}
            >
              Donate now
              <ChevronRight className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="#our-students" className="text-white/90 hover:text-white font-medium text-sm sm:text-base transition-colors">
            See the impact →
          </Link>
        </div>
      </div>
    </section>
  );
}

function StudentMediaCard({ item, index }: { item: (typeof STUDENT_MEDIA)[0]; index: number }) {
  const isVideo = item.type === "video";
  const gradient = index % 3 === 0 ? "linear-gradient(135deg, #1D3B6C 0%, #2A4A7A 100%)" : index % 3 === 1 ? "linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)" : "linear-gradient(135deg, #1D3B6C 0%, #2E7D32 100%)";
  return (
    <div
      className="shrink-0 w-[280px] sm:w-[320px] rounded-2xl overflow-hidden border-2 border-white shadow-lg transition-transform hover:scale-[1.02]"
      style={{ scrollSnapAlign: "start", borderColor: "rgba(255,255,255,0.8)" }}
    >
      <div
        className="aspect-[4/3] flex items-center justify-center relative"
        style={{ background: gradient }}
      >
        {isVideo ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
              <Play className="w-8 h-8 text-white fill-white ml-1" />
            </div>
          </div>
        ) : (
          <GraduationCap className="w-16 h-16 text-white/40" />
        )}
        <span className="absolute bottom-2 left-2 right-2 text-center text-white/90 text-xs font-medium">
          {item.label}
        </span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Nav */}
      <header className="w-full border-b border-gray-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.jpeg"
              alt="RIDWAN FOUNDATION"
              width={40}
              height={40}
              className="rounded-lg"
            />
            <span
              className="text-lg font-semibold tracking-tight"
              style={{ color: colors.navy }}
            >
              RIDWAN FOUNDATION
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium transition-colors hover:opacity-80"
                style={{ color: colors.navy }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/auth/sign-in" className="hidden sm:inline-flex">
              <Button
                variant="ghost"
                className="font-medium rounded-xl"
                style={{ color: colors.navy }}
              >
                Sign in
              </Button>
            </Link>
            <Link href="/support/payment">
              <Button
                className="font-semibold text-white rounded-xl shadow-md hover:shadow-lg hover:opacity-95 transition-all duration-200"
                style={{ backgroundColor: colors.green }}
              >
                Support RIDWAN FOUNDATION
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden rounded-lg"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" style={{ color: colors.navy }} />
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="md:hidden border-t border-gray-200/80 bg-white/95 backdrop-blur-md px-4 py-4 flex flex-col gap-2"
            style={{ boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="py-2 text-sm font-medium"
                style={{ color: colors.navy }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/auth/sign-in" className="pt-2" onClick={() => setMobileMenuOpen(false)}>
              <span className="text-sm font-medium" style={{ color: colors.green }}>
                Sign in
              </span>
            </Link>
          </div>
        )}
      </header>

      {/* Hero — donor-first with student photos/videos carousel background + left/right scroll */}
      <HeroSection />

      {/* Our Students – scrolling photos & videos */}
      <section id="our-students" className="py-16 sm:py-24 px-0 overflow-hidden" style={{ backgroundColor: colors.cream }}>
        <div className="max-w-6xl mx-auto px-4 mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: colors.navy }}>
            Our students & life at the Markaz
          </h2>
          <p className="mt-3 text-lg max-w-xl" style={{ color: colors.textMuted }}>
            Photos and moments from the classroom. Replace these placeholders with your own images and videos.
          </p>
        </div>
        <div className="relative">
          <div className="flex gap-4 overflow-x-auto pb-6 px-4 scroll-smooth scrollbar-thin" style={{ scrollSnapType: "x mandatory", scrollbarWidth: "thin" }}>
            {[...STUDENT_MEDIA, ...STUDENT_MEDIA].map((item, i) => (
              <StudentMediaCard key={`${item.id}-${i}`} item={item} index={i} />
            ))}
          </div>
          <div className="absolute left-0 top-0 bottom-6 w-12 bg-gradient-to-r from-[#F5F7FA] to-transparent pointer-events-none z-10" />
          <div className="absolute right-0 top-0 bottom-6 w-12 bg-gradient-to-l from-[#F5F7FA] to-transparent pointer-events-none z-10" />
        </div>
        <div className="max-w-6xl mx-auto px-4 mt-8 text-center">
          <Link href="/support/payment">
            <Button
              size="lg"
              variant="outline"
              className="rounded-xl font-semibold border-2"
              style={{ borderColor: colors.navy, color: colors.navy }}
            >
              Support our students
            </Button>
          </Link>
        </div>
      </section>

      {/* Section: Give in the name of education — two columns */}
      <section
        id="about"
        className="py-16 sm:py-24 px-4"
        style={{ backgroundColor: colors.cream }}
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: colors.navy }}>
              Consider <span style={{ color: colors.green }}>giving</span> in the name of education
            </h2>
            <p className="mt-6 text-lg leading-relaxed" style={{ color: colors.textMuted }}>
              The Quran and Sunnah place great value on knowledge and learning. By supporting RIDWAN FOUNDATION, you help provide structured Islamic and academic education, so the next generation grows upon sound understanding.
            </p>
            <div className="mt-8">
              <Link href="/support">
                <Button
                  size="lg"
                  className="font-semibold rounded-xl shadow-md hover:shadow-lg hover:opacity-95 transition-all duration-200"
                  style={{ backgroundColor: colors.navy, color: colors.white }}
                >
                  Support Now
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div
              className="aspect-[4/3] rounded-2xl overflow-hidden shadow-xl flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${colors.navyLight} 0%, ${colors.navy} 100%)`,
              }}
            >
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                  backgroundSize: "24px 24px",
                }}
              />
              <GraduationCap
                className="w-24 h-24 sm:w-32 sm:h-32 relative z-10 opacity-90"
                style={{ color: colors.cream }}
              />
            </div>
            <div
              className="absolute -right-2 top-1/2 -translate-y-1/2 w-2 h-24 rounded-full opacity-60 hidden lg:block"
              style={{ backgroundColor: colors.green }}
            />
          </div>
        </div>
      </section>

      {/* Full-width navy quote + CTA */}
      <section
        className="relative py-20 sm:py-28 px-4 overflow-hidden"
        style={{ backgroundColor: colors.navy }}
      >
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <p
            className="text-xl sm:text-2xl font-medium leading-relaxed"
            style={{ color: colors.textOnNavy }}
          >
            The Quran places significant value on education, study, and research.
          </p>
          <div className="mt-8">
            <Link href="/support/payment">
              <Button
                size="lg"
                className="font-semibold rounded-xl shadow-md hover:shadow-lg hover:opacity-95 transition-all duration-200"
                style={{ backgroundColor: colors.green, color: colors.white }}
              >
                Support Now
              </Button>
            </Link>
          </div>
        </div>
        <div
          className="absolute bottom-0 left-0 right-0 h-16 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 24px, white 24px, white 26px)",
          }}
        />
      </section>

      {/* Let children be children — two cards + CTA */}
      <section
        id="education"
        className="py-16 sm:py-24 px-4"
        style={{ backgroundColor: colors.cream }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 mb-12">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${colors.green}20` }}
            >
              <Sparkles className="w-6 h-6" style={{ color: colors.green }} />
            </div>
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: colors.navy }}>
                Let children <span style={{ color: colors.green }}>be children</span>
              </h2>
              <p className="mt-3 text-lg" style={{ color: colors.textMuted }}>
                A safe, structured environment for learning and growth.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div
              className="rounded-2xl border border-gray-200/80 bg-white p-8 shadow-sm hover:shadow-md transition-shadow duration-200"
              style={{ backgroundColor: colors.white }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-6"
                style={{ backgroundColor: `${colors.green}18` }}
              >
                <BookOpen className="w-7 h-7" style={{ color: colors.green }} />
              </div>
              <h3 className="text-xl font-semibold" style={{ color: colors.navy }}>
                Quality Education
              </h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                Curriculum built on the Book and Sunnah, with strong academic foundations for every student.
              </p>
            </div>
            <div
              className="rounded-2xl border border-gray-200/80 bg-white p-8 shadow-sm hover:shadow-md transition-shadow duration-200"
              style={{ backgroundColor: colors.white }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-6"
                style={{ backgroundColor: `${colors.green}18` }}
              >
                <Heart className="w-7 h-7" style={{ color: colors.green }} />
              </div>
              <h3 className="text-xl font-semibold" style={{ color: colors.navy }}>
                Nurturing Environment
              </h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                Teachers and staff committed to character, discipline, and care alongside learning.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link href="/support/payment">
              <Button
                size="lg"
                className="font-semibold rounded-xl shadow-md hover:shadow-lg hover:opacity-95 transition-all duration-200"
                style={{ backgroundColor: colors.navy, color: colors.white }}
              >
                Support Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Resources — dynamic list from data (replace with API when ready) */}
      <section
        id="resources"
        className="py-16 sm:py-24 px-4"
        style={{ backgroundColor: colors.cream }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 mb-12">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${colors.green}20` }}
            >
              <BookOpen className="w-6 h-6" style={{ color: colors.green }} />
            </div>
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: colors.navy }}>
                <span style={{ color: colors.green }}>Resources</span> for learning
              </h2>
              <p className="mt-3 text-lg" style={{ color: colors.textMuted }}>
                Guides, articles, and recommended reading from RIDWAN FOUNDATION.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {getResources().map((resource) => (
              <Link
                key={resource.id}
                href={resource.href}
                className="group rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-200 text-left"
                style={{ backgroundColor: colors.white }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${colors.green}18` }}
                >
                  <FileText className="w-6 h-6" style={{ color: colors.green }} />
                </div>
                <h3 className="text-lg font-semibold group-hover:opacity-90" style={{ color: colors.navy }}>
                  {resource.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed line-clamp-2" style={{ color: colors.textMuted }}>
                  {resource.description}
                </p>
                <span
                  className="inline-flex items-center gap-1 mt-3 text-sm font-medium"
                  style={{ color: colors.green }}
                >
                  Read more
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>

          <div className="text-center">
            <Link href="/resources">
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl font-semibold border-2"
                style={{ borderColor: colors.navy, color: colors.navy }}
              >
                View all resources
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Support section — footer-style, emphasizes direct payment */}
      <section
        id="support"
        className="relative py-16 sm:py-20 px-4 overflow-hidden"
        style={{ backgroundColor: colors.navy }}
      >
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 lg:gap-16">
            <div className="flex-1">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: colors.white }}>
                Support RIDWAN FOUNDATION
              </h2>
              <p className="mt-3 text-base sm:text-lg max-w-xl opacity-90" style={{ color: colors.textOnNavy }}>
                Send your donation directly via EVC Plus. Fast, secure, and goes straight to RIDWAN FOUNDATION.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link href="/support/payment" className="inline-flex">
                <Button
                  size="lg"
                  className="w-full sm:w-auto text-base font-bold px-8 py-6 rounded-xl shadow-xl hover:shadow-2xl hover:opacity-95 transition-all duration-200 flex items-center justify-center gap-2"
                  style={{ backgroundColor: colors.green, color: colors.white }}
                >
                  <CreditCard className="w-5 h-5" />
                  Pay directly via EVC Plus
                </Button>
              </Link>
            </div>
          </div>
          <div className="mt-10 pt-8 border-t border-white/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link
                href="/support/payment"
                className="font-medium hover:opacity-90 transition-opacity"
                style={{ color: colors.textOnNavy }}
              >
                Direct payment (EVC Plus)
              </Link>
            
            </div>
            <p className="text-xs opacity-70" style={{ color: colors.textOnNavy }}>
              All donations support Islamic education at RIDWAN FOUNDATION.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="py-12 px-4 border-t"
        style={{ backgroundColor: colors.white }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.jpeg"
                alt="RIDWAN FOUNDATION"
                width={36}
                height={36}
                className="rounded-lg"
              />
              <span className="text-sm" style={{ color: colors.textMuted }}>
                © {new Date().getFullYear()} RIDWAN FOUNDATION. All rights reserved.
              </span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <Link href="/support/payment" className="font-semibold hover:opacity-80 transition-opacity" style={{ color: colors.green }}>
                Pay directly (EVC Plus)
              </Link>
              <Link href="/support" className="font-medium hover:opacity-80 transition-opacity" style={{ color: colors.navy }}>
                Standing order
              </Link>
              <Link href="#about" className="font-medium hover:opacity-80 transition-opacity" style={{ color: colors.navy }}>
                Our Mission
              </Link>
              <Link href="#resources" className="font-medium hover:opacity-80 transition-opacity" style={{ color: colors.navy }}>
                Resources
              </Link>
              <Link href="#about" className="font-medium hover:opacity-80 transition-opacity" style={{ color: colors.navy }}>
                About Us
              </Link>
              <Link href="/auth/sign-in" className="font-medium hover:opacity-80 transition-opacity" style={{ color: colors.navy }}>
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
