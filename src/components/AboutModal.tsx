import React from 'react';
import {
  X,
  ArrowLeft,
  BookOpen,
  Target,
  Compass,
  ShieldAlert,
  Wallet,
  Copyright,
  GraduationCap,
} from 'lucide-react';
import { BRAND } from '../constants/brand';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPage?: boolean;
}

const DISCLAIMER_POINTS: string[] = [
  'BCA Study Point is an independent educational resource platform and is not affiliated with, associated with, sponsored by, or officially endorsed by any college, university, educational board, or government authority.',
  "All materials are provided for educational and reference purposes only. They are intended to support students' preparation and should not be considered a substitute for official textbooks, classroom teaching, university notices, or prescribed syllabuses.",
  'We do not guarantee that any particular question, topic, or study material will appear in university examinations. Students are advised to follow their official syllabus and academic guidelines.',
  'BCA Study Point does not claim to provide guaranteed examination questions, confirmed suggestions, or guaranteed academic results.',
  'Any university, institution, course, subject, or examination names mentioned on this platform are used solely for identification and educational reference purposes.',
  'Students are responsible for verifying academic information against official sources whenever necessary.',
];

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, isPage = false }) => {
  if (!isOpen) return null;

  return (
    <div
      className={
        isPage
          ? 'min-h-[80vh] flex flex-col items-center px-3 sm:px-6 py-4 sm:py-6 bg-transparent text-[#111111]'
          : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs'
      }
    >
      {isPage && (
        <div className="w-full max-w-4xl mb-3 flex items-center justify-between gap-2">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B80D27] hover:bg-[#FFF1F2] px-3 py-1.5 rounded-lg bg-white border border-red-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <span className="text-[11px] font-bold text-neutral-500">
            About &amp; Academic Disclaimer
          </span>
        </div>
      )}

      <div
        className={`w-full max-w-4xl rounded-2xl border border-red-200 shadow-[0_6px_24px_rgba(185,28,28,0.06)] relative text-left bg-white text-[#111111] ${
          isPage ? 'p-4 sm:p-6' : 'max-h-[90vh] overflow-y-auto p-4 sm:p-6 my-auto'
        }`}
      >
        {!isPage && (
          <button
            onClick={onClose}
            aria-label="Close About dialog"
            className="absolute top-3.5 right-3.5 p-1.5 text-neutral-500 hover:text-[#B80D27] rounded-lg hover:bg-[#FFF1F2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* 1. Hero Identity & Platform Overview */}
        <div className="rounded-xl p-4 sm:p-5 bg-[#FFF5F6] border border-red-200 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
            <img
              src={BRAND.logoUrl}
              alt="BCA Study Point Logo"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-red-200 shadow-xs shrink-0"
            />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#111111] tracking-tight">
                About BCA Study Point
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#B80D27]">
                Independent Student-Oriented Educational Resource Platform
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs sm:text-sm text-neutral-700 leading-relaxed">
            <p>
              <strong className="text-[#111111]">BCA Study Point</strong> is an independent
              student-oriented educational resource platform created with the aim of making academic
              study materials more accessible and convenient for BCA students.
            </p>
            <div className="rounded-lg bg-white border border-red-100 p-3 flex items-start gap-2.5">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#C8102E] shrink-0 mt-0.5" />
              <p className="text-neutral-700">
                The platform is developed from a student&apos;s perspective to help fellow students
                access useful study resources, including subject-wise notes, question banks, study
                suggestions, and other academic reference materials.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Objective & Vision (Light Green & Light Blue Matching Theme) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div className="rounded-xl p-4 bg-[#F0FDF4] border border-emerald-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#15803D] shrink-0">
                <Target className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-extrabold text-[#111111]">Our Objective</h2>
            </div>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              Our objective is to support students in their academic preparation by providing
              organized and easily accessible learning resources at affordable prices.
            </p>
          </div>

          <div className="rounded-xl p-4 bg-[#EFF6FF] border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-blue-100 border border-blue-300 flex items-center justify-center text-[#1D4ED8] shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-extrabold text-[#111111]">Structured Learning Access</h2>
            </div>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              We believe that access to organized study resources can make academic preparation
              easier. BCA Study Point aims to create a convenient learning resource platform where
              students can find relevant materials according to their semester, subjects, and
              specialization.
            </p>
          </div>
        </div>

        {/* 3. Independence & Academic Disclaimer */}
        <div className="rounded-xl p-4 bg-amber-50/70 border border-amber-200 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#111111]">
                Independence &amp; Academic Guidelines
              </h2>
              <p className="text-[11px] text-neutral-600">
                Important points regarding platform scope and reference use
              </p>
            </div>
          </div>

          <ol className="space-y-2">
            {DISCLAIMER_POINTS.map((point, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white border border-amber-200/80"
              >
                <span className="w-5 h-5 rounded bg-[#FFF1F2] border border-red-200 text-[#B80D27] text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                  {index + 1}
                </span>
                <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">{point}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* 4. Pricing & Intellectual Property (Light Purple & Soft Pink) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div className="rounded-xl p-4 bg-[#FAF5FF] border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-purple-100 border border-purple-300 flex items-center justify-center text-[#6D28D9] shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-extrabold text-[#111111]">
                Transparent &amp; Optional Pricing
              </h2>
            </div>
            <div className="space-y-2 text-xs sm:text-sm text-neutral-700 leading-relaxed">
              <p>
                A nominal amount may be charged for access to certain digital materials and services
                to cover applicable preparation, organization, digital hosting, maintenance, and
                platform-related expenses.
              </p>
              <p className="font-semibold text-[#111111]">
                All applicable prices and package details are displayed before purchase. Purchasing
                any material is optional.
              </p>
            </div>
          </div>

          <div className="rounded-xl p-4 bg-neutral-50 border border-neutral-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-[#FFF1F2] border border-red-200 flex items-center justify-center text-[#B80D27] shrink-0">
                <Copyright className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-extrabold text-[#111111]">
                Intellectual Property Rights
              </h2>
            </div>
            <div className="space-y-2 text-xs sm:text-sm text-neutral-700 leading-relaxed">
              <p>
                All original content, designs, and materials created by BCA Study Point remain
                subject to their applicable intellectual property rights.
              </p>
              <p>
                Third-party content, trademarks, and educational references belong to their
                respective owners. We do not claim ownership of materials belonging to third parties.
              </p>
            </div>
          </div>
        </div>

        {/* 5. Closing Mission & Signature */}
        <div className="rounded-xl p-4 bg-[#FFF5F6] border border-red-200 text-center space-y-2.5">
          <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed max-w-2xl mx-auto">
            Our aim is to make academic resources accessible, organized, and affordable for
            students while maintaining transparency, responsible practices, and respect for
            intellectual property.
          </p>
          <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-red-200 text-[#B80D27] font-extrabold text-xs sm:text-sm">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>BCA Study Point – Your Study Partner.</span>
          </div>
        </div>

        {/* Action Footer */}
        <div className="mt-4 pt-3 border-t border-neutral-100 flex justify-end">
          <button
            onClick={onClose}
            className="btn-gold-primary px-5 py-2 rounded-lg text-xs font-extrabold cursor-pointer"
          >
            {isPage ? 'Back to Storefront' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
