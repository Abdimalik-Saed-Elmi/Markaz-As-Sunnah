"use client";

import React from "react";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { useSettingsDialog } from "@/components/settings/SettingsDialogContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type DashboardHeaderProps = {
  email: string | null | undefined;
  breadcrumbLabelKey: string;
};

export function DashboardHeader({ email, breadcrumbLabelKey }: DashboardHeaderProps) {
  const { openSettings } = useSettingsDialog();
  const { t } = useLanguage();

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4">
      <SidebarTrigger className="-ms-1 size-9" />
      <Separator orientation="vertical" className="h-5" />
      <Breadcrumb>
        <BreadcrumbList className="gap-2">
          <BreadcrumbItem className="hidden md:block">
            <BreadcrumbLink href="#">
              {email}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden md:block" />
          <BreadcrumbItem>
            <BreadcrumbPage>
              {t(breadcrumbLabelKey)}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ms-auto flex items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={openSettings}
          aria-label={t("settings.title")}
          title={t("settings.title")}
          className="h-9 w-9 p-0 md:w-auto md:min-w-0 md:px-3 text-muted-foreground hover:text-foreground hover:bg-muted/80 flex items-center gap-2 rtl:flex-row-reverse"
        >
          <Settings className="size-5 shrink-0" />
          <span className="hidden md:inline">{t("settings.title")}</span>
        </Button>
      </div>
    </header>
  );
}
