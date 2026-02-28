"use client";

import React, { useCallback, useEffect, useState } from "react";
import { getT } from "@/lib/i18n/bilingual";

const STORAGE_KEY = "app-lang";
export type Locale = "en" | "ar";

function getStoredLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "ar" || stored === "en") return stored;
  return "en";
}

function applyLocale(locale: Locale) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const body = document.body;
  if (locale === "ar") {
    root.setAttribute("dir", "rtl");
    root.setAttribute("lang", "ar");
    root.classList.add("rtl");
    body?.classList.add("rtl");
  } else {
    root.setAttribute("dir", "ltr");
    root.setAttribute("lang", "en");
    root.classList.remove("rtl");
    body?.classList.remove("rtl");
  }
}

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (path: string) => string;
  direction: "ltr" | "rtl";
  lang: "en" | "ar";
};

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const initial = getStoredLocale();
    setLocaleState(initial);
    applyLocale(initial);
  }, [mounted]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, next);
      applyLocale(next);
    }
  }, []);

  const t = useCallback(
    (path: string): string => {
      try {
        const pair = getT(path);
        if (pair && typeof pair.ar === "string" && typeof pair.en === "string") {
          return locale === "ar" ? pair.ar : pair.en;
        }
      } catch (_) {
        // ignore
      }
      return typeof path === "string" ? path : "";
    },
    [locale]
  );

  const direction = locale === "ar" ? "rtl" : "ltr";
  const lang = locale;
  const value: LanguageContextValue = { locale, setLocale, t, direction, lang };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) {
    return {
      locale: "en" as const,
      setLocale: () => {},
      t: (path: string) => {
        try {
          const pair = getT(path);
          return pair?.en ?? path ?? "";
        } catch {
          return typeof path === "string" ? path : "";
        }
      },
      direction: "ltr" as const,
      lang: "en" as const,
    };
  }
  return ctx;
}
