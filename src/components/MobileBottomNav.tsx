import React from 'react';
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

  const handleHomeClick = () => {
    if (currentView !== 'catalog') {
      setCurrentView('catalog');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        className={`flex flex-col items-center justify-center min-w-[112px] py-1.5 px-4 rounded-xl transition-colors cursor-pointer ${
          currentView === 'catalog'
            ? 'bg-[#FFF1F2] text-[#C8102E]'
            : 'text-[#1F2937] hover:text-[#C8102E]'
        }`}
      >
        <Home
          className="w-5 h-5 mb-0.5"
          strokeWidth={currentView === 'catalog' ? 2.4 : 2}
        />
        <span className="text-[11px] font-bold tracking-tight leading-none">Home</span>
      </button>

      {/* 2. My Notes Tab (Right Side) */}
      <button
        type="button"
        data-tour="my-notes-mobile"
        onClick={() => {
          if (isLoggedIn) {
            setCurrentView('purchased');
          } else {
            onOpenAuth();
          }
        }}
        className={`flex flex-col items-center justify-center min-w-[112px] py-1.5 px-4 rounded-xl transition-colors cursor-pointer ${
          currentView === 'purchased'
            ? 'bg-[#FFF1F2] text-[#C8102E]'
            : 'text-[#1F2937] hover:text-[#C8102E]'
        }`}
      >
        <GraduationCap
          className="w-5 h-5 mb-0.5"
          strokeWidth={currentView === 'purchased' ? 2.4 : 2}
        />
        <span className="text-[11px] font-bold tracking-tight leading-none">My Notes</span>
      </button>
    </nav>
  );
};
