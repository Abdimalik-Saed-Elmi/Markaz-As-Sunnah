"use client";

import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils";

type ThemeValue = "light" | "dark" | "system";

export function SettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useLanguage();

  const currentTheme = (theme ?? "system") as ThemeValue;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{t("settings.title")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Theme */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">{t("settings.theme")}</Label>
            <div className="flex gap-2">
              {(
                [
                  { value: "light" as const, icon: Sun, labelKey: "settings.themeLight" },
                  { value: "dark" as const, icon: Moon, labelKey: "settings.themeDark" },
                  { value: "system" as const, icon: Monitor, labelKey: "settings.themeSystem" },
                ] as const
              ).map(({ value, icon: Icon, labelKey }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex flex-1 flex-col items-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors",
                    currentTheme === value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground/50 hover:bg-muted/50"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {t(labelKey)}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">{t("settings.language")}</Label>
            <Select
              value={locale}
              onValueChange={(v) => setLocale(v as "en" | "ar")}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">{t("settings.langEnglish")}</SelectItem>
                <SelectItem value="ar">{t("settings.langArabic")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
