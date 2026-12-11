import React, { useState } from 'react';
import { UserCheck, LogOut, Lock, UserPlus, Menu, X, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRAND } from '../constants/brand';
import type { AppView } from '../types';

interface NavbarProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  selectedCount: number;
  tagline?: string;
  onOpenCart: () => void;
  onOpenAuth: (isRegister?: boolean) => void;
  onOpenContact: () => void;
  onOpenAbout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  selectedCount,
  tagline,
  onOpenCart,
  onOpenAuth,
  onOpenContact,
  onOpenAbout,
}) => {
  const { student, isLoggedIn, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    if (currentView !== 'catalog') {
      setCurrentView('catalog');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/85 shadow-[0_1px_6px_rgba(0,0,0,0.04)] text-[#111111]">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-15 flex items-center justify-between gap-2">
        {/* Left: Official Brand Logo & Name (Untouched Logo, Crisp Black Typography) */}
        <div
          onClick={() => {
            setCurrentView('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 cursor-pointer min-w-0 select-none"
        >
          <img
            src={BRAND.logoUrl}
            alt="BCA STUDY POINT Logo"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover ring-1 ring-red-200 shadow-xs shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] sm:text-base font-black tracking-tight text-[#111111] leading-tight truncate">
              BCA STUDY POINT
            </span>
            <span className="text-[9.5px] sm:text-[11px] font-medium text-neutral-600 leading-tight truncate">
              {tagline || BRAND.tagline}
            </span>
          </div>
        </div>

        {/* Center: Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 text-xs font-bold">
          <button
            onClick={() => {
              setCurrentView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentView === 'catalog'
                ? 'bg-[#FFF1F2] text-[#B80D27]'
                : 'text-neutral-700 hover:text-[#B80D27] hover:bg-neutral-100'
            }`}
          >
            Home
          </button>

          <button
            onClick={() => scrollToSection('subjects')}
            className="px-3 py-1.5 rounded-lg text-neutral-700 hover:text-[#B80D27] hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            Subjects
          </button>

          <button
            onClick={onOpenAbout}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentView === 'about'
                ? 'bg-[#FFF1F2] text-[#B80D27]'
                : 'text-neutral-700 hover:text-[#B80D27] hover:bg-neutral-100'
            }`}
          >
            About
          </button>

          <button
            onClick={onOpenContact}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              currentView === 'contact'
                ? 'bg-[#FFF1F2] text-[#B80D27]'
                : 'text-neutral-700 hover:text-[#B80D27] hover:bg-neutral-100'
            }`}
          >
            Contact
          </button>

          <button
            data-tour="my-notes-desktop"
            onClick={() => {
              if (isLoggedIn) {
                setCurrentView('purchased');
              } else {
                onOpenAuth();
              }
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer ${
              currentView === 'purchased'
                ? 'bg-[#FFF1F2] text-[#B80D27]'
                : 'text-[#9E0B22] hover:bg-[#FFF1F2]'
            }`}
          >
            My Notes
          </button>

          <button
            onClick={() => setCurrentView('admin')}
            className="px-2.5 py-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 flex items-center gap-1 transition-colors cursor-pointer"
            title="Administrator Portal"
          >
            <Lock className="w-3 h-3 text-neutral-400" />
            <span>Admin</span>
          </button>
        </nav>

        {/* Right: Compact White+Red Action Buttons & Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Desktop Cart Button (Hidden on mobile because MobileBottomNav has the Cart badge) */}
          {selectedCount > 0 && currentView === 'catalog' && (
            <button
              onClick={onOpenCart}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-extrabold text-[#9E0B22] bg-[#FFF1F2] hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{selectedCount} Selected</span>
            </button>
          )}

          {isLoggedIn && student ? (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                onClick={() => setCurrentView('purchased')}
                className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#9E0B22] bg-[#FFF1F2] hover:bg-red-100/80 border border-red-200 px-2 sm:px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                title={student.email}
              >
                <UserCheck className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                <span className="truncate max-w-[74px] sm:max-w-[115px]">{student.fullName}</span>
              </button>
              <button
                onClick={logout}
                className="p-1.5 text-neutral-500 hover:text-[#C8102E] rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              {/* Login Button: White + Deep Red Outline */}
              <button
                onClick={() => onOpenAuth(false)}
                className="px-2.5 sm:px-3.5 py-1.5 text-[11.5px] sm:text-xs font-bold text-[#C8102E] bg-white hover:bg-[#FFF1F2] border border-[#C8102E]/85 rounded-lg transition-colors cursor-pointer whitespace-nowrap leading-none"
              >
                Login
              </button>

              {/* Register Button: Deep Red Solid */}
              <button
                onClick={() => onOpenAuth(true)}
                className="px-2.5 sm:px-3.5 py-1.5 text-[11.5px] sm:text-xs font-bold text-white bg-gradient-to-b from-[#DC143C] to-[#9E0B22] hover:from-[#C8102E] hover:to-[#8A091D] rounded-lg shadow-xs flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap leading-none"
              >
                <UserPlus className="w-3.5 h-3.5 stroke-[2.25] shrink-0" />
                <span>Register</span>
              </button>
            </div>
          )}

          {/* Mobile Hamburger Menu */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-[#111111] hover:text-[#C8102E] rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Clean White Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-neutral-200 shadow-lg px-3 py-2.5">
          <div className="flex flex-col gap-1 text-xs font-bold text-neutral-800">
            <button
              onClick={() => {
                setCurrentView('catalog');
                setMobileMenuOpen(false);
              }}
              className={`text-left py-2 px-3 rounded-lg transition-colors ${
                currentView === 'catalog'
                  ? 'bg-[#FFF1F2] text-[#B80D27]'
                  : 'hover:bg-neutral-100 text-neutral-800'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('subjects')}
              className="text-left py-2 px-3 rounded-lg hover:bg-neutral-100 text-neutral-800 transition-colors"
            >
              BCA 3rd Sem Subjects
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAbout();
              }}
              className={`text-left py-2 px-3 rounded-lg transition-colors ${
                currentView === 'about'
                  ? 'bg-[#FFF1F2] text-[#B80D27]'
                  : 'hover:bg-neutral-100 text-neutral-800'
              }`}
            >
              About Platform
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className={`text-left py-2 px-3 rounded-lg transition-colors ${
                currentView === 'contact'
                  ? 'bg-[#FFF1F2] text-[#B80D27]'
                  : 'hover:bg-neutral-100 text-neutral-800'
              }`}
            >
              Contact Support
            </button>
            <button
              onClick={() => {
                if (isLoggedIn) {
                  setCurrentView('purchased');
                } else {
                  onOpenAuth(false);
                }
                setMobileMenuOpen(false);
              }}
              className={`text-left py-2 px-3 rounded-lg transition-colors ${
                currentView === 'purchased'
                  ? 'bg-[#FFF1F2] text-[#B80D27]'
                  : 'text-[#9E0B22] hover:bg-[#FFF1F2]'
              }`}
            >
              Purchased Content (My Notes)
            </button>
            <button
              onClick={() => {
                setCurrentView('admin');
                setMobileMenuOpen(false);
              }}
              className="text-left py-2 px-3 rounded-lg hover:bg-neutral-100 text-neutral-500 flex items-center gap-1.5 border-t border-neutral-100 mt-1 pt-2.5"
            >
              <Lock className="w-3.5 h-3.5 text-neutral-400" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
