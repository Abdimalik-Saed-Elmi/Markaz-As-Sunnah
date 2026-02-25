"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { signOut } from "next-auth/react";
import { User, Settings, LogOut, ChevronDown } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type UserDropdownProps = {
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
};

const UserDropdown = ({ user }: UserDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
    setIsOpen((prev) => !prev);
  };

  const handleLogout = async () => {
    setLogoutOpen(false);
    setIsOpen(false);
    await signOut({ callbackUrl: "/auth/sign-in" });
  };

  const displayName = user?.name || user?.email || "User";
  const role = (user?.role as string) || "Student";

  return (
    <>
      <div className="hidden lg:block relative">
        <button
          ref={buttonRef}
          type="button"
          className="flex items-center space-x-3 text-white/90 hover:text-white transition-all duration-300 hover:bg-white/10 rounded-xl px-4 py-2 backdrop-blur-sm"
          onClick={toggleDropdown}
        >
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center border-2 border-white/30">
            <User className="w-5 h-5" />
          </div>
          <div className="text-left min-w-0">
            <span className="font-medium text-sm block truncate max-w-[140px]">
              {displayName}
            </span>
            <p className="text-xs text-white/70 capitalize">{role}</p>
          </div>
          <ChevronDown
            className={`w-4 h-4 flex-shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {isOpen &&
        typeof window !== "undefined" &&
        createPortal(
          <div
            ref={dropdownRef}
            className="fixed w-56 bg-white rounded-xl shadow-2xl border border-gray-200 z-[99999]"
            style={{
              top: dropdownPosition.top,
              right: dropdownPosition.right,
              minWidth: "224px",
            }}
          >
            <div className="p-2">
              {user?.email && (
                <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100 truncate">
                  {user.email}
                </div>
              )}
              <Link
                href="/dashboard/student/settings"
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 group w-full"
                onClick={() => setIsOpen(false)}
              >
                <Settings className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span>Settings</span>
              </Link>
              <button
                type="button"
                className="flex items-center space-x-3 w-full px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 group border-0 bg-transparent cursor-pointer text-left"
                onClick={() => setLogoutOpen(true)}
              >
                <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span>{t("sidebar.logOut")}</span>
              </button>
            </div>
          </div>,
          document.body
        )}

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent className="bg-background text-foreground border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("common.confirmLogoutTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("common.confirmLogoutMsg")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="mt-0">{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleLogout()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("sidebar.logOut")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default UserDropdown;
