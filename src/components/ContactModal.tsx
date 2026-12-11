import React from 'react';
import { X, Phone, MessageSquare, Clock, ShieldCheck, ArrowLeft } from 'lucide-react';
import { BRAND } from '../constants/brand';

import type { SiteSettings } from '../types';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPage?: boolean;
  siteSettings?: SiteSettings | null;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  isPage = false,
  siteSettings,
}) => {
  if (!isOpen) return null;

  const supportPhone =
    siteSettings?.payment?.whatsappPhone ||
    siteSettings?.payment?.primaryPhone ||
    BRAND.payment?.whatsappPhone ||
    '8145775413';

  return (
    <div
      className={
        isPage
          ? 'min-h-[78vh] flex flex-col items-center justify-center p-3 sm:p-4 py-5 bg-transparent text-[#111111]'
          : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs'
      }
    >
      {isPage && (
        <div className="w-full max-w-md mb-2.5">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B80D27] hover:bg-[#FFF1F2] px-3 py-1.5 rounded-lg bg-white border border-red-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Home</span>
          </button>
        </div>
      )}
      <div className="rounded-2xl max-w-md w-full p-4 sm:p-6 bg-white border border-red-200 shadow-[0_6px_24px_rgba(185,28,28,0.08)] relative text-left my-auto text-[#111111]">
        {!isPage && (
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 text-neutral-500 hover:text-[#B80D27] rounded-lg hover:bg-[#FFF1F2] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-3.5">
          <img
            src={BRAND.logoUrl}
            alt="Logo"
            className="w-11 h-11 rounded-full object-cover ring-2 ring-red-200 shadow-xs"
          />
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#111111]">Student Support &amp; Helpline</h2>
            <p className="text-xs text-[#B80D27] font-bold">{BRAND.name}</p>
          </div>
        </div>

        <p className="text-xs text-neutral-700 mb-3.5 leading-relaxed">
          কোনো সমস্যা বা সাহায্যের জন্য নিচে দেওয়া নাম্বারে আমাদের সাথে সরাসরি কল বা হোয়াটসঅ্যাপে যোগাযোগ করতে পারেন।
        </p>

        <div className="space-y-2.5 text-xs">
          {/* Official WhatsApp Support */}
          <a
            href={`https://wa.me/91${supportPhone}?text=${encodeURIComponent(
              'Hello BCA Study Point, I need help with my order'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 bg-[#F0FDF4] hover:bg-emerald-50 rounded-xl border border-emerald-300 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#16A34A]">
                <MessageSquare className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="font-extrabold text-[#111111] block">Official WhatsApp (Chat)</span>
                <span className="text-xs text-[#15803D] font-mono font-bold">{supportPhone}</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#16A34A] text-white text-[10px] font-extrabold">
              Chat Now →
            </span>
          </a>

          {/* Primary Call Helpline */}
          <a
            href={`tel:${supportPhone}`}
            className="p-3 bg-[#FFF5F6] hover:bg-[#FFF1F2] rounded-xl border border-red-200 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white border border-red-200 flex items-center justify-center text-[#C8102E]">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="font-extrabold text-[#111111] block">Helpline / Direct Call</span>
                <span className="text-xs text-[#B80D27] font-mono font-bold">{supportPhone}</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#B80D27] text-white text-[10px] font-extrabold">
              Call Now →
            </span>
          </a>

          {/* Official BharatPe UPI ID */}
          <div className="p-3 bg-[#EFF6FF] rounded-xl border border-blue-200 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white border border-blue-200 flex items-center justify-center text-[#2563EB] shrink-0">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="font-extrabold text-[#111111] text-[11px] block">Official BharatPe UPI</span>
                <span className="text-[11px] text-[#1D4ED8] font-mono font-bold block truncate">
                  {BRAND.payment?.upiId || 'BHARATPE2D0I0H4R5P81095@unitype'}
                </span>
              </div>
            </div>
          </div>

          {/* Activation Notice */}
          <div className="p-3 bg-[#FFF5F6] rounded-xl border border-red-200 flex items-start gap-2.5 text-[11px] text-[#111111]">
            <Clock className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-extrabold text-[#B80D27] block">অ্যাক্টিভেশন সময়:</span>
              <p className="text-neutral-700 leading-snug">
                পেমেন্ট করার <strong className="text-[#111111]">১০ থেকে ২০ মিনিটের মধ্যে</strong> আপনার অ্যাকাউন্টে সম্পূর্ণ অ্যাক্সেস দিয়ে দেওয়া হবে।
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-neutral-100 flex justify-end">
          <button
            onClick={onClose}
            className="btn-gold-primary px-5 py-2 rounded-lg text-xs font-extrabold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
