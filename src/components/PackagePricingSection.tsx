import React, { useMemo } from 'react';
import {
  Check,
  CheckCircle2,
  Flame,
  Layers,
  BookOpen,
  ArrowRight,
  X,
  TrendingDown,
  UserPlus,
  Languages,
  GraduationCap,
} from 'lucide-react';
import type { Product, EffectivePackagePricing, SiteSettings } from '../types';
import {
  CORE_SUBJECT_IDS,
  LANGUAGE_SUBJECT_IDS,
  SPECIALIZATION_SUBJECT_IDS,
  calculatePackagePrice,
  PACKAGE_PRICING,
} from '../constants/packageConfig';

interface PackagePricingSectionProps {
  products: Product[];
  selectedProductIds: string[];
  purchasedProductIds?: string[];
  livePricing?: EffectivePackagePricing | null;
  siteSettings?: SiteSettings | null;
  isLoggedIn?: boolean;
  studentName?: string;
  onSelectLanguage: (langId: string | null) => void;
  onSelectSpecialization: (specId: string | null) => void;
  onProceedToCheckout: () => void;
  onOpenAuth?: (isRegister: boolean) => void;
  onOpenViewer?: (productId: string) => void;
}

export const PackagePricingSection: React.FC<PackagePricingSectionProps> = ({
  products,
  selectedProductIds,
  purchasedProductIds = [],
  livePricing,
  siteSettings,
  isLoggedIn = false,
  studentName,
  onSelectLanguage,
  onSelectSpecialization,
  onProceedToCheckout,
  onOpenAuth,
  onOpenViewer,
}) => {
  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    products.filter((p) => p.published !== false).forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const coreIds = useMemo(
    () => (livePricing?.compulsoryProductIds?.length ? livePricing.compulsoryProductIds : [...CORE_SUBJECT_IDS]),
    [livePricing]
  );
  const langIds = useMemo(
    () => (livePricing?.languageProductIds?.length ? livePricing.languageProductIds : [...LANGUAGE_SUBJECT_IDS]),
    [livePricing]
  );
  const specIds = useMemo(
    () => (livePricing?.specializationProductIds?.length ? livePricing.specializationProductIds : [...SPECIALIZATION_SUBJECT_IDS]),
    [livePricing]
  );

  const coreProducts = useMemo(() => {
    return coreIds.map((id) => productMap.get(id)).filter(Boolean) as Product[];
  }, [coreIds, productMap]);

  const languageProducts = useMemo(() => {
    return langIds.map((id) => productMap.get(id)).filter(Boolean) as Product[];
  }, [langIds, productMap]);

  const specializationProducts = useMemo(() => {
    return specIds.map((id) => productMap.get(id)).filter(Boolean) as Product[];
  }, [specIds, productMap]);

  const pricing = useMemo(() => {
    return calculatePackagePrice(selectedProductIds, livePricing);
  }, [selectedProductIds, livePricing]);

  const coreTier = livePricing?.core || PACKAGE_PRICING.core;
  const langTier = livePricing?.language || PACKAGE_PRICING.language;
  const specTier = livePricing?.specialization || PACKAGE_PRICING.specialization;
  const isOfferActive = livePricing ? livePricing.offerActive : true;
  const activeCorePrice = isOfferActive ? coreTier.launchPrice : coreTier.regularPrice;
  const activeLangPrice = isOfferActive ? langTier.launchPrice : langTier.regularPrice;
  const activeSpecPrice = isOfferActive ? specTier.launchPrice : specTier.regularPrice;

  const activeLanguageProduct = pricing.selectedLanguageId
    ? productMap.get(pricing.selectedLanguageId)
    : null;

  const activeSpecializationProduct = pricing.selectedSpecializationId
    ? productMap.get(pricing.selectedSpecializationId)
    : null;

  return (
    <section
      id="packages-pricing"
      className="max-w-5xl mx-auto px-2.5 sm:px-4 pt-1 pb-3 sm:py-3 relative select-none text-[#111111]"
      aria-label="Package Selection & Pricing Section"
    >
      <div id="subjects" className="absolute -top-16 left-0 pointer-events-none" />

      <div className="space-y-2.5 sm:space-y-3">
        {/* Clean Top Section Header Row */}
        <div className="rounded-xl border border-red-100 bg-gradient-to-r from-[#FFF7F8] to-white px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-2 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-[#C8102E] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-[13.5px] sm:text-lg font-extrabold text-[#111111] tracking-tight leading-tight truncate">
                {siteSettings?.homepage?.sectionTitle || 'Package Selection & Pricing'}
              </h2>
              <p className="text-[10px] sm:text-xs font-semibold text-[#1E3A8A]/85 leading-tight mt-0.5 truncate">
                {siteSettings?.homepage?.sectionBadge || 'BCA 3rd Semester · Solved Question Banks'}
              </p>
            </div>
          </div>

          <div className="shrink-0 inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg bg-[#FFF7ED] border border-amber-400/90 shadow-xs">
            <Flame className="w-3.5 h-3.5 text-[#EA580C] fill-[#FB923C]/40 shrink-0" aria-hidden="true" />
            <span className="text-[10px] sm:text-xs font-extrabold text-[#C2410C] whitespace-nowrap">
              {livePricing?.offerBadgeText || 'Up to 34% OFF'}
            </span>
          </div>
        </div>

        {/* Responsive Grid: Color-Coded Packages + Clean White/Red Order Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3.5 items-start">
          {/* Left Column: Core (Green) + Language (Blue) + Specialization (Purple) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-2.5 sm:space-y-3">

            {/* 1. MAIN CORE (4 PAPERS) — Light Green Fixed Theme */}
            <div className="rounded-xl p-2.5 sm:p-3 bg-[#F0FDF4] border border-emerald-300/90 shadow-[0_1px_4px_rgba(22,163,74,0.06)]">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-emerald-200/80">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-extrabold bg-[#16A34A] text-white shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                      FIXED
                    </span>
                    <h3 className="text-[13px] sm:text-[15px] font-extrabold text-[#111111] tracking-tight">
                      Main Core ({coreProducts.length} Papers)
                    </h3>
                  </div>
                  <span className="block text-[10px] sm:text-[11px] font-bold text-[#15803D] mt-0.5 leading-snug">
                    ✓ অটো-সিলেক্টেড · এগুলো বাদ দেওয়া যাবে না
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {coreTier.regularPrice > activeCorePrice && (
                    <span className="text-xs sm:text-sm text-neutral-500 line-through font-bold tabular-nums">
                      ₹{coreTier.regularPrice}
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-lg bg-[#16A34A] text-white text-sm sm:text-base font-black tabular-nums leading-none shadow-xs">
                    ₹{activeCorePrice}
                  </span>
                </div>
              </div>

              {/* Compact 2x2 Mobile / 4-Col Desktop White Subject Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                {coreProducts.map((prod) => {
                  const isPurchased = purchasedProductIds.includes(prod.id);
                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-lg p-1.5 sm:p-2 border border-emerald-200/90 flex items-center gap-1.5 sm:gap-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <div className="w-8 h-10 sm:w-9 sm:h-11 rounded overflow-hidden bg-white shrink-0 border border-neutral-200/80">
                        {prod.coverImageUrl || prod.imageUrl ? (
                          <img
                            src={prod.coverImageUrl || prod.imageUrl}
                            alt={prod.subjectName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain p-0.5"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-800 font-bold text-[7px] p-0.5 text-center">
                            {prod.subjectCode}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="block text-[9px] sm:text-[10px] font-extrabold text-[#B80D27] leading-tight truncate">
                          {prod.subjectCode}
                        </span>
                        <h4 className="font-extrabold text-[10.5px] sm:text-[11.5px] text-[#111111] leading-[1.2] line-clamp-2 mt-0.5">
                          {prod.subjectName}
                        </h4>
                      </div>

                      {isPurchased && onOpenViewer ? (
                        <button
                          type="button"
                          onClick={() => onOpenViewer(prod.id)}
                          className="text-[9px] font-extrabold text-[#15803D] bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded cursor-pointer shrink-0 hover:bg-emerald-100"
                        >
                          Read
                        </button>
                      ) : (
                        <span
                          aria-label="Included"
                          className="w-4.5 h-4.5 sm:w-5 sm:h-5 rounded bg-[#16A34A] text-white flex items-center justify-center shrink-0"
                        >
                          <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. LANGUAGE ADD-ON — Light Blue Theme */}
            <div className="rounded-xl p-2.5 sm:p-3 bg-[#EFF6FF] border border-blue-300/90 shadow-[0_1px_4px_rgba(37,99,235,0.06)]">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-blue-200/80">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-7 rounded-md bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Languages className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-[13px] sm:text-[15px] font-extrabold text-[#111111] tracking-tight">
                        Language Add-on
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-blue-100 text-[#1D4ED8] border border-blue-200 shrink-0">
                        CHOOSE 1
                      </span>
                    </div>
                    <span className="block text-[10px] sm:text-[11px] font-bold text-[#1E40AF] leading-snug">
                      নিজে বেছে নিন (যেকোনো ১টি বা Skip)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {pricing.selectedLanguageId && (
                    <button
                      type="button"
                      onClick={() => onSelectLanguage(null)}
                      className="text-[10px] font-bold text-[#B80D27] hover:bg-red-50 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white border border-red-200 cursor-pointer transition-colors"
                    >
                      <X className="w-2.5 h-2.5" />
                      <span>Skip</span>
                    </button>
                  )}
                  <span className="text-sm sm:text-base font-black text-[#1D4ED8] tabular-nums">
                    +₹{activeLangPrice}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {languageProducts.map((prod) => {
                  const isSelected = pricing.selectedLanguageId === prod.id;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => onSelectLanguage(isSelected ? null : prod.id)}
                      aria-pressed={isSelected}
                      className={`rounded-lg p-1.5 sm:p-2 border transition-all cursor-pointer flex items-center gap-1.5 sm:gap-2 text-left select-none ${
                        isSelected
                          ? 'bg-blue-50/70 border-[#2563EB] ring-1 ring-[#2563EB]/30 shadow-xs'
                          : 'bg-white border-blue-200/90 hover:border-blue-400'
                      }`}
                    >
                      <div className="w-8 h-10 sm:w-9 sm:h-11 rounded overflow-hidden shrink-0 bg-white border border-neutral-200/80">
                        {prod.coverImageUrl || prod.imageUrl ? (
                          <img
                            src={prod.coverImageUrl || prod.imageUrl}
                            alt={prod.subjectName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain p-0.5"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-800 font-bold text-[7px] text-center">
                            {prod.subjectCode}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="block text-[9px] sm:text-[10px] font-extrabold text-[#1E3A8A] leading-tight truncate">
                          {prod.subjectCode}
                        </span>
                        <h4 className="font-extrabold text-[10.5px] sm:text-xs text-[#111111] leading-[1.2] line-clamp-2 mt-0.5">
                          {prod.subjectName}
                        </h4>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#2563EB] border-[#2563EB] text-white'
                            : 'border-neutral-400 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. SPECIALIZATION ADD-ON — Light Purple Theme */}
            <div className="rounded-xl p-2.5 sm:p-3 bg-[#FAF5FF] border border-purple-300/90 shadow-[0_1px_4px_rgba(124,58,237,0.06)]">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-purple-200/80">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-7 rounded-md bg-purple-100 text-[#6D28D9] flex items-center justify-center shrink-0 border border-purple-200/80">
                    <GraduationCap className="w-4.5 h-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-[13px] sm:text-[15px] font-extrabold text-[#111111] tracking-tight">
                        Specialization Add-on
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-purple-100 text-[#6D28D9] border border-purple-200 shrink-0">
                        CHOOSE 1
                      </span>
                    </div>
                    <span className="block text-[10px] sm:text-[11px] font-bold text-[#5B21B6] leading-snug">
                      নিজে বেছে নিন (যেকোনো ১টি বা Skip)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {pricing.selectedSpecializationId && (
                    <button
                      type="button"
                      onClick={() => onSelectSpecialization(null)}
                      className="text-[10px] font-bold text-[#B80D27] hover:bg-red-50 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white border border-red-200 cursor-pointer transition-colors"
                    >
                      <X className="w-2.5 h-2.5" />
                      <span>Skip</span>
                    </button>
                  )}
                  <span className="text-sm sm:text-base font-black text-[#6D28D9] tabular-nums">
                    +₹{activeSpecPrice}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 sm:gap-2">
                {specializationProducts.map((prod) => {
                  const isSelected = pricing.selectedSpecializationId === prod.id;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => onSelectSpecialization(isSelected ? null : prod.id)}
                      aria-pressed={isSelected}
                      className={`rounded-lg p-1.5 sm:p-2 border transition-all cursor-pointer flex items-center lg:flex-col lg:items-stretch gap-1.5 text-left select-none ${
                        isSelected
                          ? 'bg-purple-50/80 border-[#7C3AED] ring-1 ring-[#7C3AED]/30 shadow-xs'
                          : 'bg-white border-purple-200/90 hover:border-purple-400'
                      }`}
                    >
                      <div className="w-8 h-10 lg:w-full lg:aspect-[3/4] lg:max-h-20 rounded overflow-hidden bg-white shrink-0 border border-neutral-200/80">
                        {prod.coverImageUrl || prod.imageUrl ? (
                          <img
                            src={prod.coverImageUrl || prod.imageUrl}
                            alt={prod.subjectName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain p-0.5"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-purple-50 text-purple-800 font-bold text-[7px] text-center">
                            {prod.subjectCode}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[9px] font-extrabold text-[#6D28D9] truncate">
                            {prod.subjectCode}
                          </span>
                          <span className="hidden lg:inline text-[9.5px] font-black text-[#6D28D9] shrink-0">
                            +₹{activeSpecPrice}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-[10.5px] sm:text-[11px] text-[#111111] leading-[1.2] line-clamp-2 mt-0.5">
                          {prod.subjectName}
                        </h4>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 lg:self-end transition-colors ${
                          isSelected
                            ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                            : 'border-neutral-400 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Clean White + Deep Red Order Summary & Checkout CTA */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-18">
            <div className="rounded-xl p-3 sm:p-4 bg-white border border-red-200 shadow-[0_2px_12px_rgba(185,28,28,0.07)] space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-red-100">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#C8102E]" aria-hidden="true" />
                  <h3 className="font-extrabold text-xs sm:text-sm text-[#111111]">Order Summary</h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#FFF1F2] text-[#9E0B22] border border-red-200">
                  <BookOpen className="w-3 h-3 text-[#C8102E]" aria-hidden="true" />
                  {pricing.totalPdfs} Subjects
                </span>
              </div>

              {/* Compact Selected Breakdown */}
              <div className="space-y-1.5 text-[11.5px] pb-2 border-b border-neutral-100">
                <div className="flex items-center justify-between text-neutral-800">
                  <span className="font-semibold">✓ {coreProducts.length} Core Subjects (Fixed)</span>
                  <span className="font-extrabold text-[#111111] tabular-nums">₹{activeCorePrice}</span>
                </div>
                {activeLanguageProduct && (
                  <div className="flex items-center justify-between text-neutral-800">
                    <span className="truncate pr-2 font-semibold">+ {activeLanguageProduct.subjectName}</span>
                    <span className="font-extrabold text-[#1D4ED8] shrink-0 tabular-nums">+₹{activeLangPrice}</span>
                  </div>
                )}
                {activeSpecializationProduct && (
                  <div className="flex items-center justify-between text-neutral-800">
                    <span className="truncate pr-2 font-semibold">+ {activeSpecializationProduct.subjectName}</span>
                    <span className="font-extrabold text-[#6D28D9] shrink-0 tabular-nums">+₹{activeSpecPrice}</span>
                  </div>
                )}
              </div>

              {/* Total & Savings */}
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-xs text-neutral-600">Total:</span>
                  <span className="text-2xl font-black text-[#B80D27] tabular-nums leading-none">
                    ₹{pricing.launchOfferPrice}
                  </span>
                  {pricing.regularPrice > pricing.launchOfferPrice && (
                    <span className="text-xs line-through text-neutral-400 font-semibold tabular-nums">
                      ₹{pricing.regularPrice}
                    </span>
                  )}
                </div>
                {pricing.totalSavings > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-[#15803D] border border-emerald-200">
                    <TrendingDown className="w-3 h-3" aria-hidden="true" />
                    Save ₹{pricing.totalSavings}
                  </span>
                )}
              </div>

              {!isLoggedIn ? (
                <div className="space-y-2 pt-0.5">
                  <p className="text-[10.5px] text-neutral-600 leading-snug">
                    পেমেন্টের আগে একবার <strong className="text-[#111111]">Register</strong> করুন (পরে শুধু ইমেইল দিয়েই লগইন করতে পারবেন)।
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => (onOpenAuth ? onOpenAuth(true) : onProceedToCheckout())}
                      className="flex-1 py-2.5 px-3 rounded-lg text-xs font-extrabold text-white bg-gradient-to-b from-[#DC143C] to-[#9E0B22] hover:from-[#C8102E] hover:to-[#8A091D] flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all"
                    >
                      <UserPlus className="w-3.5 h-3.5 stroke-[2.4]" aria-hidden="true" />
                      <span>Register &amp; Pay (₹{pricing.launchOfferPrice})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => (onOpenAuth ? onOpenAuth(false) : onProceedToCheckout())}
                      className="px-3.5 py-2.5 rounded-lg text-xs font-bold bg-white hover:bg-[#FFF1F2] text-[#C8102E] border border-[#C8102E]/85 cursor-pointer shrink-0 transition-colors"
                    >
                      Login
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 pt-0.5">
                  {studentName && (
                    <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-[#15803D] flex items-center gap-1.5 font-bold truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
                      <span className="truncate">Account: {studentName}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={onProceedToCheckout}
                    className="w-full py-2.5 px-3 rounded-lg text-xs sm:text-sm font-extrabold text-white bg-gradient-to-b from-[#DC143C] to-[#9E0B22] hover:from-[#C8102E] hover:to-[#8A091D] flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all"
                  >
                    <span>Proceed to Payment (₹{pricing.launchOfferPrice})</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
