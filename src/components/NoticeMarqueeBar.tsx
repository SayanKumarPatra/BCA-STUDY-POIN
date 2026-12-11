import React from 'react';
import { Megaphone } from 'lucide-react';
import type { SiteSettings } from '../types';

interface NoticeMarqueeBarProps {
  siteSettings?: SiteSettings | null;
}

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.03 2C6.51 2 2.02 6.48 2.02 12c0 1.94.56 3.76 1.52 5.3L2 22l4.84-1.51A9.96 9.96 0 0 0 12.03 22c5.52 0 10-4.48 10-10S17.55 2 12.03 2Zm5.84 14.12c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.61.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.16 1.37 2.46 1.52.3.15.48.13.66-.08.18-.2.76-.89.96-1.19.2-.3.41-.25.68-.15.28.1 1.77.83 2.07.98.3.15.51.23.58.35.08.13.08.73-.17 1.43Z" />
  </svg>
);

const MarqueeSegment: React.FC = () => (
  <div className="inline-flex items-center whitespace-nowrap shrink-0 text-[11.5px] sm:text-[13px] font-bold tracking-tight leading-none">
    <span className="text-[#B80D27] font-extrabold">27x4 স্টাডি আপডেট</span>
    <span className="text-[#111111]">&nbsp;পেতে আমাদের&nbsp;</span>
    <span className="text-[#C8102E] font-extrabold">WhatsApp গ্রুপে Join করুন।</span>

    <span
      aria-hidden="true"
      className="mx-3.5 sm:mx-5 text-neutral-300 font-normal select-none"
    >
      |
    </span>

    <span className="text-[#111111]">তোমাদের আসন্ন পরীক্ষার জন্য&nbsp;</span>
    <span className="text-[#C8102E] font-extrabold">BCA Study Point</span>
    <span className="text-[#111111]">
      -এর পক্ষ থেকে সকল শিক্ষার্থীকে আন্তরিক শুভেচ্ছা ও শুভকামনা।
    </span>

    <span
      aria-hidden="true"
      className="mx-3.5 sm:mx-5 text-neutral-300 font-normal select-none"
    >
      |
    </span>
  </div>
);

const OFFICIAL_WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/DZiwaMKPMhf1Y0n57WQFop';

export const NoticeMarqueeBar: React.FC<NoticeMarqueeBarProps> = () => {
  const whatsappGroupHref = OFFICIAL_WHATSAPP_GROUP_URL;

  return (
    <div
      role="region"
      aria-label="Important Notice"
      className="w-full max-w-5xl mx-auto pt-1.5 sm:pt-2"
    >
      <div className="h-9 sm:h-10 w-full bg-white/95 border border-[#FECDD3] rounded-full shadow-[0_3px_12px_rgba(200,16,46,0.08)] px-2 sm:px-2.5 flex items-center gap-1.5 sm:gap-2 overflow-hidden">
        {/* Left Notice Megaphone Icon */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pl-0.5">
          <Megaphone
            className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#C8102E] -rotate-12 shrink-0"
            strokeWidth={2.3}
            aria-hidden="true"
          />
          <span aria-hidden="true" className="h-4 w-[1px] bg-[#FECDD3] shrink-0" />
        </div>

        {/* Continuous Single-Line Seamless Marquee */}
        <div className="flex-1 min-w-0 overflow-hidden relative flex items-center h-full">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-white to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-white to-transparent z-10"
          />

          <div className="bca-marquee-track items-center">
            <MarqueeSegment />
            <MarqueeSegment />
          </div>
        </div>

        {/* Right Compact Green WhatsApp Join Now Button */}
        <a
          href={whatsappGroupHref}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white text-[10.5px] sm:text-xs font-extrabold tracking-tight shadow-[0_2px_6px_rgba(21,128,61,0.28)] whitespace-nowrap transition-all active:scale-95 cursor-pointer"
        >
          <WhatsAppGlyph className="w-3.5 h-3.5 shrink-0" />
          <span>Join Now</span>
        </a>
      </div>
    </div>
  );
};
