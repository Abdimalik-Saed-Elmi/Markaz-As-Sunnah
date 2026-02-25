"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { SettingsDialog } from "./SettingsDialog";

type SettingsDialogContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  openSettings: () => void;
};

const SettingsDialogContext = createContext<SettingsDialogContextValue | null>(null);

export function SettingsDialogProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openSettings = useCallback(() => setOpen(true), []);

  return (
    <SettingsDialogContext.Provider value={{ open, setOpen, openSettings }}>
      {children}
      <SettingsDialog open={open} onOpenChange={setOpen} />
    </SettingsDialogContext.Provider>
  );
}

export function useSettingsDialog(): SettingsDialogContextValue {
  const ctx = useContext(SettingsDialogContext);
  if (!ctx) {
    return {
      open: false,
      setOpen: () => {},
      openSettings: () => {},
    };
  }
  return ctx;
}
