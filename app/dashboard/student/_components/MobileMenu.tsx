"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  User,
  Menu,
  X,
  Sparkles,
  BarChart3,
  GraduationCap,
  MessageCircle,
  LogOut,
  Settings
} from 'lucide-react';

const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { t } = useLanguage();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = async () => {
    setLogoutOpen(false);
    setIsOpen(false);
    await signOut({ callbackUrl: '/auth/sign-in' });
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button 
        className="lg:hidden p-3 text-white/90 hover:text-white transition-all duration-300 hover:bg-white/10 rounded-xl backdrop-blur-sm"
        onClick={toggleMenu}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={toggleMenu}
          />
          
          {/* Menu Content */}
          <div className="absolute top-20 left-0 right-0 bg-[#28a745] text-white shadow-2xl">
            <div className="px-6 py-8 space-y-6">
              {/* Mobile Navigation Links */}
              <nav className="space-y-3">
                <Link 
                  href="/dashboard/student" 
                  className="flex items-center space-x-4 px-4 py-4 text-white/90 hover:text-white hover:bg-white/10 rounded-2xl transition-all duration-300 group"
                  onClick={toggleMenu}
                >
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-lg">Dashboard</span>
                </Link>
                
                <Link 
                  href="#" 
                  className="flex items-center space-x-4 px-4 py-4 text-white/90 hover:text-white hover:bg-white/10 rounded-2xl transition-all duration-300 group"
                  onClick={toggleMenu}
                >
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-lg">Finance</span>
                </Link>
                
                <Link 
                  href="/dashboard/student/results" 
                  className="flex items-center space-x-4 px-4 py-4 text-white/90 hover:text-white hover:bg-white/10 rounded-2xl transition-all duration-300 group"
                  onClick={toggleMenu}
                >
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-lg">Academics</span>
                </Link>
                
                <Link 
                  href="#" 
                  className="flex items-center space-x-4 px-4 py-4 text-white/90 hover:text-white hover:bg-white/10 rounded-2xl transition-all duration-300 group"
                  onClick={toggleMenu}
                >
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-lg">Student Messages</span>
                </Link>
              </nav>

              {/* Mobile User Menu */}
              <div className="pt-6 border-t border-white/20">
                <div className="flex items-center space-x-4 px-4 py-4">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center border-2 border-white/30">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-medium text-white text-lg">USAMA SAID MOHAMED</p>
                    <p className="text-white/70 text-sm">Student</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <Link 
                    href="/dashboard/student/settings" 
                    className="flex items-center space-x-4 px-4 py-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300 group"
                    onClick={toggleMenu}
                  >
                    <Settings className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="font-medium">Settings</span>
                  </Link>
                  <button
                    type="button"
                    className="flex items-center space-x-4 w-full px-4 py-3 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300 group"
                    onClick={() => { setLogoutOpen(true); }}
                  >
                    <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="font-medium">{t('sidebar.logOut')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent className="bg-background text-foreground border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('common.confirmLogoutTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('common.confirmLogoutMsg')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="mt-0">{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleLogout()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('sidebar.logOut')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MobileMenu; 