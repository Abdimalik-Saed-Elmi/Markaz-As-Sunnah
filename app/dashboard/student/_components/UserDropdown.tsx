"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { 
  User, 
  Settings,
  LogOut,
  ChevronDown
} from 'lucide-react';

const UserDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target as Node) &&
          dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right
      });
    }
    setIsOpen(!isOpen);
  };

  return (
    <>
      <div className="hidden lg:block relative">
        <button 
          ref={buttonRef}
          className="flex items-center space-x-3 text-white/90 hover:text-white transition-all duration-300 hover:bg-white/10 rounded-xl px-4 py-2 backdrop-blur-sm"
          onClick={toggleDropdown}
          type="button"
        >
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center border-2 border-white/30">
            <User className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="font-medium text-sm">USAMA SAID MOHAMED</span>
            <p className="text-xs text-white/70">Student</p>
          </div>
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Dropdown Menu using Portal */}
      {isOpen && typeof window !== 'undefined' && createPortal(
        <div 
          ref={dropdownRef}
          className="fixed w-56 bg-white rounded-xl shadow-2xl border border-gray-200 z-[99999]"
          style={{ 
            top: dropdownPosition.top,
            right: dropdownPosition.right,
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid #e5e7eb',
            zIndex: 99999,
            minWidth: '224px'
          }}
        >
          <div className="p-2">
            <Link 
              href="/dashboard/student/settings" 
              className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
              onClick={() => setIsOpen(false)}
              style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', color: '#374151', textDecoration: 'none' }}
            >
              <Settings className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Settings</span>
            </Link>
            <button 
              className="flex items-center space-x-3 w-full px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
              onClick={() => setIsOpen(false)}
              style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', color: '#374151', width: '100%', border: 'none', background: 'none', cursor: 'pointer' }}
            >
              <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Logout</span>
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default UserDropdown; 