import React from 'react';
import { Home, BookOpen, MessageCircle, ShoppingCart, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AppView } from '../types';

interface MobileBottomNavProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  selectedCount: number;
  whatsappPhone?: string;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  setCurrentView,
  selectedCount,
  whatsappPhone = '8145775413',
  onOpenCart,
  onOpenAuth,
}) => {
  const { isLoggedIn } = useAuth();

  const handleHomeClick = () => {
    if (currentView !== 'catalog') {
      setCurrentView('catalog');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubjectsClick = () => {
    if (currentView !== 'catalog') {
      setCurrentView('catalog');
      setTimeout(() => {
        document.getElementById('subjects')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('subjects')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200/90 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] grid grid-cols-5 gap-1 items-center select-none"
    >
      {/* 1. Home Tab */}
      <button
        type="button"
        onClick={handleHomeClick}
        className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
          currentView === 'catalog'
            ? 'bg-[#FFF1F2] text-[#C8102E]'
            : 'text-[#1F2937] hover:text-[#C8102E]'
        }`}
      >
        <Home
          className="w-5 h-5 mb-0.5"
          strokeWidth={currentView === 'catalog' ? 2.4 : 2}
        />
        <span className="text-[10px] font-bold tracking-tight leading-none">Home</span>
      </button>

      {/* 2. Subjects Tab */}
      <button
        type="button"
        onClick={handleSubjectsClick}
        className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[#1F2937] hover:text-[#C8102E] transition-colors cursor-pointer"
      >
        <BookOpen className="w-5 h-5 mb-0.5" strokeWidth={2} />
        <span className="text-[10px] font-bold tracking-tight leading-none">Subjects</span>
      </button>

      {/* 3. Direct WhatsApp Support Tab */}
      <a
        href={`https://wa.me/91${whatsappPhone}?text=Hello%20BCA%20Study%20Point%20Support`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[#1F2937] hover:text-[#16A34A] transition-colors cursor-pointer"
      >
        <MessageCircle className="w-5 h-5 mb-0.5 text-[#16A34A]" strokeWidth={2.2} />
        <span className="text-[10px] font-bold tracking-tight leading-none">WhatsApp</span>
      </a>

      {/* 4. Cart Tab (Solid Deep Red Count Badge) */}
      <button
        type="button"
        onClick={onOpenCart}
        className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl relative transition-colors cursor-pointer ${
          currentView === 'checkout'
            ? 'bg-[#FFF1F2] text-[#C8102E]'
            : 'text-[#1F2937] hover:text-[#C8102E]'
        }`}
      >
        <div className="relative">
          <ShoppingCart className="w-5 h-5 mb-0.5" strokeWidth={2} />
          {selectedCount > 0 && (
            <span className="absolute -top-1.5 -right-2.5 bg-[#DC2626] text-white text-[9.5px] font-extrabold rounded-full min-w-[17px] h-[17px] px-1 flex items-center justify-center shadow-xs leading-none tabular-nums">
              {selectedCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-bold tracking-tight leading-none">Cart</span>
      </button>

      {/* 5. My Notes / Purchased Tab */}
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
        className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
          currentView === 'purchased'
            ? 'bg-[#FFF1F2] text-[#C8102E]'
            : 'text-[#1F2937] hover:text-[#C8102E]'
        }`}
      >
        <GraduationCap
          className="w-5 h-5 mb-0.5"
          strokeWidth={currentView === 'purchased' ? 2.4 : 2}
        />
        <span className="text-[10px] font-bold tracking-tight leading-none">My Notes</span>
      </button>
    </nav>
  );
};
