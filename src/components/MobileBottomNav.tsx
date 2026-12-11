import React, { useEffect, useState } from 'react';
import { Home, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AppView } from '../types';

interface MobileBottomNavProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  selectedCount?: number;
  whatsappPhone?: string;
  onOpenCart?: () => void;
  onOpenAuth: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  setCurrentView,
  onOpenAuth,
}) => {
  const { isLoggedIn } = useAuth();
  const [myNotesAuthPending, setMyNotesAuthPending] = useState(false);

  // Keep My Notes active state synced cleanly with real view changes
  useEffect(() => {
    if (currentView !== 'auth') {
      setMyNotesAuthPending(false);
    }
  }, [currentView]);

  const isHomeActive = currentView === 'catalog';
  const isMyNotesActive =
    currentView === 'purchased' || (currentView === 'auth' && myNotesAuthPending);

  const handleHomeClick = () => {
    setMyNotesAuthPending(false);
    if (currentView !== 'catalog') {
      setCurrentView('catalog');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMyNotesClick = () => {
    if (isLoggedIn) {
      setMyNotesAuthPending(false);
      if (currentView !== 'purchased') {
        setCurrentView('purchased');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setMyNotesAuthPending(true);
      onOpenAuth();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200/90 px-6 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] flex items-center justify-between select-none"
    >
      {/* 1. Home Tab (Left Side) */}
      <button
        type="button"
        onClick={handleHomeClick}
        aria-current={isHomeActive ? 'page' : undefined}
        className={`relative flex flex-col items-center justify-center min-w-[116px] py-1.5 px-4 rounded-xl transition-all duration-200 ease-out active:scale-95 cursor-pointer ${
          isHomeActive
            ? 'bg-[#FFF1F2] text-[#C8102E] ring-1 ring-[#FECDD3] shadow-[0_2px_8px_rgba(200,16,46,0.12)]'
            : 'bg-transparent text-[#1F2937] hover:bg-neutral-50 hover:text-[#C8102E]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 h-[2.5px] w-7 rounded-full bg-[#C8102E] transition-all duration-200 ease-out ${
            isHomeActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
          }`}
        />
        <Home
          className={`w-5 h-5 mb-0.5 transition-transform duration-200 ease-out ${
            isHomeActive ? 'scale-110 -translate-y-[1px] text-[#C8102E]' : 'scale-100'
          }`}
          strokeWidth={isHomeActive ? 2.4 : 2}
        />
        <span
          className={`text-[11px] tracking-tight leading-none transition-colors duration-200 ${
            isHomeActive ? 'font-extrabold text-[#C8102E]' : 'font-bold'
          }`}
        >
          Home
        </span>
      </button>

      {/* 2. My Notes Tab (Right Side) */}
      <button
        type="button"
        data-tour="my-notes-mobile"
        onClick={handleMyNotesClick}
        aria-current={isMyNotesActive ? 'page' : undefined}
        className={`relative flex flex-col items-center justify-center min-w-[116px] py-1.5 px-4 rounded-xl transition-all duration-200 ease-out active:scale-95 cursor-pointer ${
          isMyNotesActive
            ? 'bg-[#FFF1F2] text-[#C8102E] ring-1 ring-[#FECDD3] shadow-[0_2px_8px_rgba(200,16,46,0.12)]'
            : 'bg-transparent text-[#1F2937] hover:bg-neutral-50 hover:text-[#C8102E]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 h-[2.5px] w-7 rounded-full bg-[#C8102E] transition-all duration-200 ease-out ${
            isMyNotesActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
          }`}
        />
        <GraduationCap
          className={`w-5 h-5 mb-0.5 transition-transform duration-200 ease-out ${
            isMyNotesActive ? 'scale-110 -translate-y-[1px] text-[#C8102E]' : 'scale-100'
          }`}
          strokeWidth={isMyNotesActive ? 2.4 : 2}
        />
        <span
          className={`text-[11px] tracking-tight leading-none transition-colors duration-200 ${
            isMyNotesActive ? 'font-extrabold text-[#C8102E]' : 'font-bold'
          }`}
        >
          My Notes
        </span>
      </button>
    </nav>
  );
};
