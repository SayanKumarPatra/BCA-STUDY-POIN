import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Phone,
  User,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRAND } from '../constants/brand';
import { api } from '../services/api';
import {
  findStudentInRealtimeDb,
  syncStudentProfileRealtime,
  isRtdbPermissionDenied,
} from '../firebase/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultIsRegister?: boolean;
  promptNote?: string;
  onSuccess?: () => void;
  isPage?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultIsRegister = false,
  promptNote,
  onSuccess,
  isPage = false,
}) => {
  const { loginStudent, deviceInfo } = useAuth();
  const [isRegister, setIsRegister] = useState(defaultIsRegister);

  // Register fields (ONLY Full Name, WhatsApp/Mobile, Email ID)
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');

  // Sign In field (ONLY Mobile Number or Email ID)
  const [loginIdentifier, setLoginIdentifier] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRegister(defaultIsRegister);
      setError('');
    }
  }, [defaultIsRegister, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      const trimmedName = fullName.trim();
      const cleanMobile = mobile.replace(/\D/g, '');
      const cleanEmail = email.trim().toLowerCase();

      if (trimmedName.length < 2) {
        setError('দয়া করে আপনার সম্পূর্ণ নাম লিখুন।');
        return;
      }
      if (cleanMobile.length < 10) {
        setError('দয়া করে সঠিক ১০ সংখ্যার WhatsApp / মোবাইল নম্বর লিখুন।');
        return;
      }
      if (!cleanEmail || !cleanEmail.includes('@')) {
        setError('দয়া করে সঠিক ইমেইল আইডি দিন।');
        return;
      }

      setIsLoading(true);
      try {
        const regRes = await api.studentRegister({
          fullName: trimmedName,
          mobile: cleanMobile,
          email: cleanEmail,
          deviceInfo,
        });

        await syncStudentProfileRealtime({
          id: regRes.student.id,
          fullName: regRes.student.fullName,
          email: regRes.student.email,
          mobile: regRes.student.mobile,
        });

        loginStudent({
          id: regRes.student.id,
          fullName: regRes.student.fullName,
          email: regRes.student.email,
          mobile: regRes.student.mobile,
        });

        if (onSuccess) onSuccess();
        onClose();
      } catch (err: any) {
        if (err?.errorCode === 'ALREADY_EXISTS') {
          setLoginIdentifier(cleanEmail);
        }
        setError(err.message || 'রেজিস্ট্রেশন সম্পন্ন করা যায়নি।');
      } finally {
        setIsLoading(false);
      }
    } else {
      const cleanIdentifier = loginIdentifier.trim();
      if (!cleanIdentifier) {
        setError('দয়া করে আপনার মোবাইল নম্বর অথবা ইমেইল আইডি লিখুন।');
        return;
      }

      setIsLoading(true);
      try {
        const loginRes = await api.studentLogin(cleanIdentifier, deviceInfo);

        loginStudent({
          id: loginRes.student.id,
          fullName: loginRes.student.fullName,
          email: loginRes.student.email,
          mobile: loginRes.student.mobile,
        });

        if (onSuccess) onSuccess();
        onClose();
      } catch (err: any) {
        // Real-time Firebase RTDB fallback if backend didn't have the student yet
        const rtdbStudent = await findStudentInRealtimeDb(cleanIdentifier);
        if (rtdbStudent) {
          loginStudent(rtdbStudent);
          if (onSuccess) onSuccess();
          onClose();
          return;
        }
        if (isRtdbPermissionDenied()) {
          setError(
            'ডাটাবেস সংযোগে সাময়িক সমস্যা (Permission Restricted) চলছে। আপনার অ্যাকাউন্ট ও কেনা PDF সম্পূর্ণ সুরক্ষিত আছে—অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা WhatsApp (8145775413)-এ যোগাযোগ করুন।'
          );
          return;
        }
        setError(
          err.message ||
            'এই মোবাইল নম্বর বা ইমেইল আইডিতে কোনো অ্যাকাউন্ট পাওয়া যায়নি। অনুগ্রহ করে Register করুন।'
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div
      className={
        isPage
          ? 'min-h-[78vh] flex flex-col items-center justify-center p-3 sm:p-4 py-5 bg-transparent text-[#111111]'
          : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs overflow-y-auto'
      }
    >
      {isPage && (
        <div className="w-full max-w-sm mb-2.5">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B80D27] hover:bg-[#FFF1F2] px-3 py-1.5 rounded-lg bg-white border border-red-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Home</span>
          </button>
        </div>
      )}

      <div className="rounded-2xl max-w-sm w-full p-4 sm:p-5 bg-white border border-red-200 shadow-[0_6px_24px_rgba(185,28,28,0.08)] relative my-auto text-[#111111]">
        {!isPage && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1 text-neutral-500 hover:text-[#B80D27] rounded-lg hover:bg-[#FFF1F2] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Brand Header */}
        <div className="text-center mb-3.5">
          <img
            src={BRAND.logoUrl}
            alt="BCA STUDY POINT"
            className="w-12 h-12 rounded-full object-cover mx-auto mb-2 ring-2 ring-red-200 shadow-xs"
          />
          <h2 className="text-base sm:text-lg font-extrabold text-[#111111] tracking-tight">
            {isRegister ? 'Student Registration' : 'Student Login'}
          </h2>
          <p className="text-[11px] text-neutral-600 mt-0.5 font-medium">
            {isRegister
              ? 'নাম, WhatsApp/মোবাইল নম্বর ও ইমেইল দিয়ে রেজিস্টার করুন'
              : 'আপনার মোবাইল নম্বর অথবা ইমেইল আইডি দিয়ে লগইন করুন'}
          </p>
        </div>

        {/* Clean Tab Switcher */}
        <div className="flex bg-[#FFF5F6] p-1 rounded-xl text-xs font-bold mb-3.5 border border-red-200/80">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setError('');
            }}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              !isRegister
                ? 'bg-gradient-to-b from-[#DC143C] to-[#9E0B22] text-white shadow-xs'
                : 'text-neutral-700 hover:text-[#B80D27]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setError('');
            }}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              isRegister
                ? 'bg-gradient-to-b from-[#DC143C] to-[#9E0B22] text-white shadow-xs'
                : 'text-neutral-700 hover:text-[#B80D27]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Contextual Prompt Note when coming from Package Selection */}
        {promptNote && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-[#FFF5F6] border border-red-200 text-[11px] font-semibold text-[#9E0B22] text-center leading-snug">
            {promptNote}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2.5">
          {error && (
            <div className="p-2.5 bg-red-50 border border-red-300 rounded-lg text-xs text-[#9E0B22] text-left space-y-1.5">
              <p className="font-semibold">{error}</p>
              {!isRegister ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(true);
                    setError('');
                  }}
                  className="text-xs font-extrabold text-[#B80D27] hover:underline block cursor-pointer"
                >
                  👉 নতুন অ্যাকাউন্ট তৈরি করতে Register-এ ক্লিক করুন
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(false);
                    setError('');
                  }}
                  className="text-xs font-extrabold text-[#B80D27] hover:underline block cursor-pointer"
                >
                  👉 ইতিমধ্যে অ্যাকাউন্ট থাকলে Login-এ ক্লিক করুন
                </button>
              )}
            </div>
          )}

          {isRegister ? (
            <>
              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">
                  Full Name <span className="text-[#C8102E]">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="আপনার সম্পূর্ণ নাম"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">
                  WhatsApp / Mobile Number <span className="text-[#C8102E]">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9876543210"
                    maxLength={10}
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">
                  Email ID <span className="text-[#C8102E]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@gmail.com"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-[11px] font-bold text-[#111111] mb-1">
                Mobile Number or Email ID <span className="text-[#C8102E]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="9876543210 বা student@gmail.com"
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn-gold-primary w-full py-2.5 px-4 text-xs font-extrabold rounded-lg cursor-pointer mt-2 flex items-center justify-center disabled:opacity-60"
          >
            {isLoading ? 'Please Wait...' : isRegister ? 'Register Now' : 'Login Now'}
          </button>
        </form>
      </div>
    </div>
  );
};
