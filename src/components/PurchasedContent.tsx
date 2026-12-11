import React, { useEffect, useState, useMemo } from 'react';
import {
  BookOpen,
  ShieldCheck,
  Laptop,
  ArrowRight,
  Loader2,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Search,
  FileText,
  CreditCard,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BRAND } from '../constants/brand';
import { FALLBACK_PRODUCTS } from '../constants/fallbackProducts';
import {
  subscribeToOrdersRealtime,
  isPermissionDeniedError,
  isRtdbPermissionDenied,
  getCachedRtdbBackup,
} from '../firebase/firebase';
import { PaymentReceiptModal } from './PaymentReceiptModal';
import type { Order } from '../types';

interface PurchasedContentProps {
  onOpenViewer: (productId: string) => void;
  onGoToCatalog: () => void;
  onOpenAuth: () => void;
}

export const PurchasedContent: React.FC<PurchasedContentProps> = ({
  onOpenViewer,
  onGoToCatalog,
  onOpenAuth,
}) => {
  const { student, loginStudent } = useAuth();
  const [allRtdbOrders, setAllRtdbOrders] = useState<Order[]>([]);
  const [apiOrders, setApiOrders] = useState<Order[]>([]);
  const [apiPurchases, setApiPurchases] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Primary Tab Switcher: 'notes' (Default clean view) vs 'payments' (Dedicated Payment History)
  const [activeTab, setActiveTab] = useState<'notes' | 'payments'>('notes');
  const [showLookup, setShowLookup] = useState(false);

  // Receipt Modal State
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);

  // Manual lookup state (for students searching by phone or order ID)
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupActiveQuery, setLookupActiveQuery] = useState('');

  const [hasLoadedLiveOrders, setHasLoadedLiveOrders] = useState(false);
  const [rtdbAccessDenied, setRtdbAccessDenied] = useState(() => isRtdbPermissionDenied());

  // 1. Subscribe to Firebase Realtime Database for all live orders
  useEffect(() => {
    const unsubscribe = subscribeToOrdersRealtime(
      (orders) => {
        setAllRtdbOrders(orders || []);
        setHasLoadedLiveOrders(true);
        setRtdbAccessDenied(false);
      },
      (err) => {
        if (isPermissionDeniedError(err)) {
          setRtdbAccessDenied(true);
        }
        console.warn('PurchasedContent RTDB orders notice:', err);
      }
    );
    return () => unsubscribe();
  }, []);

  // 2. Fetch backend purchases & orders for current student
  const loadBackendPurchases = async (silent = false) => {
    const queryId = lookupActiveQuery || student?.id || student?.email || student?.mobile;
    if (!queryId) return;

    if (!silent) setIsLoading(true);
    setError('');

    try {
      const data = await api.getStudentPurchases(queryId);
      if (data?.orders && data.orders.length > 0) {
        setApiOrders(data.orders);
        setHasLoadedLiveOrders(true);
      } else if (data?.fromBackend && data?.orders) {
        setApiOrders(data.orders);
      }
      if (data?.purchases && data.purchases.length > 0) {
        setApiPurchases(data.purchases);
      }
      if (isRtdbPermissionDenied()) {
        setRtdbAccessDenied(true);
      }
    } catch (err: any) {
      if (!silent) {
        console.warn('Backend API purchases fetch notice:', err?.message || err);
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBackendPurchases(false);

    // Auto-poll backend every 10 seconds
    const interval = setInterval(() => {
      loadBackendPurchases(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [student?.id, student?.email, student?.mobile, lookupActiveQuery]);

  // Read resilient cached orders from localStorage so verified purchases NEVER disappear during temporary DB outages
  const lastOrderId = typeof window !== 'undefined' ? localStorage.getItem('bca_last_order_id') || '' : '';
  const localCachedOrders: Order[] = useMemo(() => {
    if (typeof window === 'undefined') return [];
    const merged: Order[] = [];
    try {
      const legacy = JSON.parse(localStorage.getItem('bca_orders') || '[]');
      if (Array.isArray(legacy)) merged.push(...legacy);
    } catch {
      // ignore
    }
    try {
      const studentBackup = JSON.parse(localStorage.getItem('bca_verified_orders_cache') || '[]');
      if (Array.isArray(studentBackup)) merged.push(...studentBackup);
    } catch {
      // ignore
    }
    const rtdbBackup = getCachedRtdbBackup<Order[]>('bca_rtdb_orders_backup');
    if (Array.isArray(rtdbBackup.data)) {
      merged.push(...rtdbBackup.data);
    }
    // Only skip local cache if live cloud sync actually returned fresh records
    if (hasLoadedLiveOrders && allRtdbOrders.length > 0) return [];
    return merged;
  }, [hasLoadedLiveOrders, allRtdbOrders.length]);

  // 3. Merge and match orders for this student (live backend + RTDB are authoritative)
  const matchedOrders: Order[] = useMemo(() => {
    const map = new Map<string, Order>();
    const combined = [...allRtdbOrders, ...apiOrders, ...localCachedOrders];

    const cleanStudentEmail = (student?.email || '').toLowerCase().trim();
    const cleanStudentMobile = (student?.mobile || '').replace(/\D/g, '');
    const cleanLookup = lookupActiveQuery.trim().toLowerCase();
    const cleanLookupDigits = lookupActiveQuery.replace(/\D/g, '');

    for (const ord of combined) {
      if (!ord || !ord.orderId) continue;

      const ordEmail = (ord.studentEmail || '').toLowerCase().trim();
      const ordMobileDigits = (ord.studentMobile || '').replace(/\D/g, '');
      const ordId = ord.orderId.toUpperCase();

      let isMatch = false;

      // Match by explicit student login
      if (student?.id && ord.userId === student.id) isMatch = true;
      if (cleanStudentEmail && ordEmail === cleanStudentEmail) isMatch = true;
      if (cleanStudentMobile && cleanStudentMobile.length >= 10 && ordMobileDigits === cleanStudentMobile) isMatch = true;

      // Guest checkout fallback before login completes
      if (!student && lastOrderId && ordId === lastOrderId.toUpperCase()) isMatch = true;

      // Match by active search lookup
      if (cleanLookup) {
        if (ordId.includes(cleanLookup.toUpperCase())) isMatch = true;
        if (ordEmail && ordEmail.includes(cleanLookup)) isMatch = true;
        if (cleanLookupDigits.length >= 8 && ordMobileDigits.includes(cleanLookupDigits)) isMatch = true;
      }

      if (isMatch) {
        const existing = map.get(ord.orderId);
        // Prefer verified status over pending if any source is verified
        if (!existing || ord.paymentStatus === 'verified') {
          map.set(ord.orderId, { ...existing, ...ord });
        }
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [allRtdbOrders, apiOrders, localCachedOrders, student, lastOrderId, lookupActiveQuery]);

  // 4. Derive purchases list from both backend API purchases and verified RTDB orders
  const resolvedPurchases = useMemo(() => {
    const purchasesMap = new Map<string, any>();

    // 1. From API purchases
    for (const p of apiPurchases) {
      purchasesMap.set(p.productId, p);
    }

    // 2. From all matched orders in RTDB / Local
    for (const ord of matchedOrders) {
      const isVerified = ord.paymentStatus === 'verified';
      const items = ord.items && ord.items.length > 0
        ? ord.items
        : (ord.selectedProductIds || []).map((id) => {
            const fb = FALLBACK_PRODUCTS.find((p) => p.id === id);
            return {
              productId: id,
              subjectCode: fb?.subjectCode || 'BCA',
              subjectName: fb?.subjectName || 'Question Bank',
            };
          });

      for (const item of items) {
        const fallback = FALLBACK_PRODUCTS.find((p) => p.id === item.productId);
        const existing = purchasesMap.get(item.productId);

        if (!existing || isVerified) {
          purchasesMap.set(item.productId, {
            purchaseId: `pur-${ord.orderId}-${item.productId}`,
            productId: item.productId,
            orderId: ord.orderId,
            accessStatus: isVerified ? 'active' : 'pending_approval',
            purchasedAt: ord.createdAt,
            subjectName: item.subjectName || fallback?.subjectName || 'BCA Question Bank',
            subjectCode: item.subjectCode || fallback?.subjectCode || 'BCA',
            semesterId: fallback?.semesterId || 'sem-3',
            pageCount: fallback?.pageCount || 30,
            examYear: fallback?.examYear || '2024-2025 Edition',
          });
        }
      }
    }

    return Array.from(purchasesMap.values());
  }, [apiPurchases, matchedOrders]);

  const activePurchases = useMemo(
    () => resolvedPurchases.filter((p) => p.accessStatus === 'active'),
    [resolvedPurchases]
  );

  const pendingOrdersCount = useMemo(
    () => matchedOrders.filter((o) => o.paymentStatus === 'pending').length,
    [matchedOrders]
  );

  const verifiedOrders = useMemo(
    () => matchedOrders.filter((o) => o.paymentStatus === 'verified'),
    [matchedOrders]
  );

  // Persist verified student orders to local backup so temporary DB outages never lock out paid students
  useEffect(() => {
    if (typeof window === 'undefined' || verifiedOrders.length === 0) return;
    try {
      const existing: Order[] = JSON.parse(localStorage.getItem('bca_verified_orders_cache') || '[]');
      const map = new Map<string, Order>();
      for (const o of existing) {
        if (o?.orderId) map.set(o.orderId, o);
      }
      for (const o of verifiedOrders) {
        if (o?.orderId) map.set(o.orderId, o);
      }
      localStorage.setItem('bca_verified_orders_cache', JSON.stringify(Array.from(map.values())));
    } catch {
      // ignore storage quota errors
    }
  }, [verifiedOrders]);

  // Consolidated all-in-one receipt only offered if student placed multiple separate verified orders
  const consolidatedVerifiedReceipt: Order | null = useMemo(() => {
    if (verifiedOrders.length <= 1) return null;
    const itemMap = new Map<string, any>();
    for (const ord of verifiedOrders) {
      const list =
        ord.items && ord.items.length > 0
          ? ord.items
          : (ord.selectedProductIds || []).map((id) => {
              const fb = FALLBACK_PRODUCTS.find((p) => p.id === id);
              return {
                productId: id,
                subjectCode: fb?.subjectCode || 'BCA',
                subjectName: fb?.subjectName || 'Question Bank',
                price: fb?.price || 20,
              };
            });
      for (const it of list) {
        if (!itemMap.has(it.productId)) {
          itemMap.set(it.productId, it);
        }
      }
    }
    const latest = verifiedOrders[0];
    return {
      ...latest,
      orderId: `ALL-${verifiedOrders.length}ORD-${latest.orderId.slice(-6)}`,
      items: Array.from(itemMap.values()),
      selectedProductIds: Array.from(itemMap.keys()),
      packageName: `Combined Receipt (${verifiedOrders.length} Purchases)`,
      totalAmount: verifiedOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0),
      paymentReference: verifiedOrders.map((o) => o.orderId).join(', '),
    };
  }, [verifiedOrders]);

  const hasAnyItems = matchedOrders.length > 0 || resolvedPurchases.length > 0;

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setLookupActiveQuery(lookupQuery.trim());

    // Auto login if 10-digit mobile number found in matching orders
    const cleanDigits = lookupQuery.replace(/\D/g, '');
    const found = allRtdbOrders.find(
      (o) =>
        (cleanDigits.length >= 10 && (o.studentMobile || '').replace(/\D/g, '') === cleanDigits) ||
        o.orderId.toUpperCase() === lookupQuery.trim().toUpperCase()
    );
    if (found && !student) {
      loginStudent({
        id: found.userId || `std_${found.orderId}`,
        fullName: found.studentName || 'Student',
        email: found.studentEmail || '',
        mobile: found.studentMobile || cleanDigits,
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-2.5 sm:py-4 px-3 sm:px-5 space-y-2.5 sm:space-y-3.5 bg-transparent text-[#111111]">
      {/* 1. Compact Top Header */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-red-100">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-xl font-extrabold text-[#111111] tracking-tight truncate">
              My Notes
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-[#15803D] border border-emerald-200 shrink-0">
              <Laptop className="w-3 h-3" />
              <span>1:1 Safe</span>
            </span>
          </div>
          {student && (
            <p className="text-[11px] text-neutral-600 font-semibold truncate">
              {student.fullName} · {student.mobile || student.email}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasAnyItems && (
            <button
              type="button"
              onClick={() => setShowLookup((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                showLookup || lookupActiveQuery
                  ? 'bg-[#B80D27] text-white border-[#B80D27]'
                  : 'bg-white text-[#B80D27] border-red-200 hover:bg-[#FFF1F2]'
              }`}
              title="অর্ডার খুঁজুন"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Find</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => loadBackendPurchases(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white text-neutral-700 border border-neutral-200 hover:border-red-200 hover:text-[#B80D27] transition-colors cursor-pointer"
            title="রিফ্রেশ করুন"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#C8102E]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* 1.5. Reassuring Notice when Cloud Database Connection is Temporarily Restricted */}
      {rtdbAccessDenied && !hasAnyItems && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-1.5">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold text-amber-900">
                ডাটাবেস সংযোগ সাময়িকভাবে বন্ধ আছে — আপনার কেনা নোট ও পেমেন্ট ১০০% সুরক্ষিত আছে।
              </p>
              <p className="text-[11px] text-amber-900/85 leading-relaxed">
                আপনাকে দ্বিতীয়বার কোনো টাকা দিতে হবে না। অ্যাডমিন ডাটাবেস সংযোগ পুনরায় চালু করলেই আপনার সব কেনা PDF আগের মতো দেখা যাবে। সাহায্যের জন্য WhatsApp করুন: <strong>8145775413</strong>।
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. ORDER LOOKUP BAR */}
      {(showLookup || Boolean(lookupActiveQuery) || !hasAnyItems) && (
        <form
          onSubmit={handleLookupSubmit}
          className="flex items-center gap-1.5 bg-[#FFF5F6] p-1.5 rounded-xl border border-red-200"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-[#C8102E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="মোবাইল নম্বর বা অর্ডার আইডি..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-red-200 rounded-lg text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#C8102E]"
            />
          </div>
          <button
            type="submit"
            className="btn-gold-primary px-3.5 py-1.5 text-xs font-extrabold rounded-lg cursor-pointer shrink-0"
          >
            খুঁজুন
          </button>
          {lookupActiveQuery && (
            <button
              type="button"
              onClick={() => {
                setLookupQuery('');
                setLookupActiveQuery('');
              }}
              className="text-[11px] font-bold text-neutral-600 hover:text-[#B80D27] px-2 py-1 cursor-pointer shrink-0"
            >
              Clear
            </button>
          )}
        </form>
      )}

      {/* 3. SINGLE-ROW COMPACT TAB SWITCHER */}
      <div className="flex items-center gap-1.5 bg-[#FFF5F6] p-1 rounded-xl border border-red-200/80">
        <button
          data-tour="notes-tab"
          onClick={() => setActiveTab('notes')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'notes'
              ? 'bg-gradient-to-b from-[#DC143C] to-[#9E0B22] text-white shadow-xs'
              : 'text-neutral-700 hover:text-[#B80D27]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            Notes ({activePurchases.length > 0 ? activePurchases.length : resolvedPurchases.length})
          </span>
        </button>

        <button
          data-tour="receipts-tab"
          onClick={() => setActiveTab('payments')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer relative ${
            activeTab === 'payments'
              ? 'bg-gradient-to-b from-[#DC143C] to-[#9E0B22] text-white shadow-xs'
              : 'text-neutral-700 hover:text-[#B80D27]'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Receipts ({matchedOrders.length})</span>
          {pendingOrdersCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1.5 right-2" />
          )}
        </button>
      </div>

      {/* 4. MAIN CONTENT AREA */}
      {isLoading && !hasAnyItems ? (
        <div className="flex flex-col items-center justify-center py-10 text-neutral-600">
          <Loader2 className="w-7 h-7 animate-spin text-[#C8102E] mb-2" />
          <span className="text-xs font-bold">লোড হচ্ছে...</span>
        </div>
      ) : error && !hasAnyItems ? (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-[#9E0B22] flex items-center justify-between">
          <span className="font-semibold">{error}</span>
          <button
            onClick={() => loadBackendPurchases(false)}
            className="flex items-center gap-1 font-extrabold text-[#B80D27] hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : !hasAnyItems ? (
        /* Compact Empty State */
        <div className="rounded-xl p-5 text-center bg-[#FFF5F6] border border-red-200 space-y-2.5">
          <BookOpen className="w-8 h-8 text-[#C8102E] mx-auto" />
          <h3 className="text-sm font-extrabold text-[#111111]">No Question Banks Found</h3>
          <p className="text-xs text-neutral-700 max-w-md mx-auto">
            পেমেন্ট করে থাকলে ওপরের বক্সে আপনার <strong className="text-[#111111]">১০ সংখ্যার মোবাইল নম্বর</strong> লিখে <strong className="text-[#B80D27]">খুঁজুন</strong> চাপুন।
          </p>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={onGoToCatalog}
              className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-lg cursor-pointer"
            >
              <span>Subjects দেখুন</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href={`https://wa.me/91${BRAND.payment?.whatsappPhone || '8145775413'}?text=${encodeURIComponent(
                'Hello BCA STUDY POINT, I completed payment but need assistance accessing my study materials.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      ) : activeTab === 'notes' ? (
        /* TAB 1: COMPACT STUDY MATERIALS */
        <div className="space-y-2">
          {pendingOrdersCount > 0 && (
            <div className="px-3 py-1.5 bg-amber-50 border border-amber-300 rounded-lg flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 min-w-0 text-amber-900 font-bold truncate">
                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="truncate">{pendingOrdersCount}টি অর্ডার ভেরিফিকেশন চলছে</span>
              </div>
              <button
                onClick={() => setActiveTab('payments')}
                className="text-[#B80D27] font-extrabold hover:underline shrink-0 cursor-pointer"
              >
                Status →
              </button>
            </div>
          )}

          {resolvedPurchases.length === 0 ? (
            <div className="p-5 text-center text-neutral-700 space-y-1 bg-[#FFF5F6] rounded-xl border border-red-200">
              <Clock className="w-6 h-6 text-amber-600 mx-auto" />
              <h4 className="text-xs font-extrabold text-[#111111]">পেমেন্ট ভেরিফিকেশন চলছে</h4>
              <p className="text-[11px] text-neutral-600">
                অনুমোদন দেওয়া মাত্রই এখানে পড়ার বাটন চলে আসবে।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {resolvedPurchases.map((item) => {
                const isActive = item.accessStatus === 'active';

                return (
                  <div
                    key={item.purchaseId || item.productId}
                    className={`rounded-xl px-3 py-2.5 border transition-colors flex items-center justify-between gap-2.5 bg-white ${
                      isActive
                        ? 'border-emerald-300 hover:border-emerald-400 shadow-[0_1px_4px_rgba(22,163,74,0.06)]'
                        : 'border-amber-300 bg-amber-50/40'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-mono text-[10px] font-extrabold text-[#B80D27] bg-[#FFF1F2] px-1.5 py-0.5 rounded border border-red-200 shrink-0">
                          {item.subjectCode}
                        </span>
                        {isActive ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#15803D] shrink-0">
                            <ShieldCheck className="w-3 h-3 text-[#16A34A]" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 shrink-0">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>Pending</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#111111] leading-tight truncate">
                        {item.subjectName}
                      </h3>
                    </div>

                    <div className="shrink-0">
                      {isActive ? (
                        <button
                          onClick={() => onOpenViewer(item.productId)}
                          className="btn-gold-primary px-3 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Read</span>
                        </button>
                      ) : (
                        <a
                          href={`https://wa.me/91${BRAND.payment?.whatsappPhone || '8145775413'}?text=${encodeURIComponent(
                            `Hello BCA STUDY POINT,\nPlease activate access for ${item.subjectCode} under order ${item.orderId}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-extrabold text-[#15803D] bg-emerald-50 border border-emerald-300 rounded-lg hover:bg-emerald-100"
                          title="Notify on WhatsApp"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Verify</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: PAYMENT HISTORY & OFFICIAL RECEIPTS */
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-0.5">
            <div>
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-[#111111]">
                <CreditCard className="w-4 h-4 text-[#C8102E]" />
                <span>আপনার পেমেন্ট হিস্ট্রি ও অফিশিয়াল রসিদ ({matchedOrders.length})</span>
              </span>
              <span className="text-[11px] text-neutral-600 block mt-0.5">
                প্রতিটি অনুমোদিত পারচেজের জন্য সব বিষয়সহ ১টি একক মানি রসিদ তৈরি হয়।
              </span>
            </div>

            {consolidatedVerifiedReceipt && (
              <button
                type="button"
                onClick={() => setSelectedReceiptOrder(consolidatedVerifiedReceipt)}
                className="btn-gold-primary px-3.5 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>সকল পারচেজের ১টি একত্রিত রসিদ</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {matchedOrders.map((ord) => {
              const isVerified = ord.paymentStatus === 'verified';
              const isFailed = ord.paymentStatus === 'rejected' || ord.paymentStatus === 'failed';
              const cleanRef = (ord.paymentReference || '').replace(/^upi_/i, '');

              return (
                <div
                  key={ord.orderId}
                  className={`rounded-xl p-3.5 sm:p-4 border bg-white shadow-[0_1px_5px_rgba(0,0,0,0.04)] ${
                    isVerified
                      ? 'border-emerald-300'
                      : isFailed
                      ? 'border-red-300'
                      : 'border-amber-300'
                  }`}
                >
                  {/* Order Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-2.5 border-b border-neutral-100">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-[#B80D27] bg-[#FFF1F2] px-2 py-0.5 rounded border border-red-200">
                          {ord.orderId}
                        </span>
                        <span className="text-xs text-neutral-600 font-medium">
                          {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-700">
                        <span>
                          Paid Amount: <strong className="text-[#B80D27] font-black text-sm">₹{ord.totalAmount}</strong>
                        </span>
                        {cleanRef && (
                          <span>
                            Ref: <strong className="font-mono text-[11px] bg-neutral-100 px-1.5 py-0.5 rounded text-[#111111]">{cleanRef}</strong>
                          </span>
                        )}
                        {ord.studentMobile && (
                          <span className="text-neutral-600">📱 {ord.studentMobile}</span>
                        )}
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div>
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-extrabold bg-emerald-50 text-[#15803D] border border-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                          <span>অনুমোদিত ও সক্রিয় (Verified)</span>
                        </span>
                      ) : isFailed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-red-50 text-[#B80D27] border border-red-300">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#C8102E]" />
                          <span>বাতিল (Rejected)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-300">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>যাচাইকরণ চলছে (Pending)</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Purchased Subjects List */}
                  <div className="py-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-neutral-600 mr-1">অন্তর্ভুক্ত বিষয়:</span>
                    {ord.items && ord.items.length > 0 ? (
                      ord.items.map((it) => (
                        <span
                          key={it.productId}
                          className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFF5F6] text-[#9E0B22] border border-red-200/80"
                        >
                          {it.subjectCode} - {it.subjectName}
                        </span>
                      ))
                    ) : (
                      (ord.selectedProductIds || []).map((pid) => {
                        const fb = FALLBACK_PRODUCTS.find((p) => p.id === pid);
                        return (
                          <span
                            key={pid}
                            className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFF5F6] text-[#9E0B22] border border-red-200/80"
                          >
                            {fb?.subjectCode || pid} - {fb?.subjectName || ''}
                          </span>
                        );
                      })
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="pt-2.5 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="text-[11px] font-semibold">
                      {isVerified ? (
                        <span className="text-[#15803D]">✓ পেমেন্ট অনুমোদিত হয়েছে। সমস্ত বিষয়ের ১টি একক রসিদ সংগ্রহ করুন।</span>
                      ) : isFailed ? (
                        <span className="text-[#B80D27]">✕ এই অর্ডারটি বাতিল করা হয়েছে।</span>
                      ) : (
                        <span className="text-amber-700">⏳ অ্যাডমিন পেমেন্ট যাচাই করছেন। অনুমোদনের পর অফিশিয়াল রসিদ পাবেন।</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isVerified && (
                        <button
                          type="button"
                          onClick={() => setSelectedReceiptOrder(ord)}
                          className="btn-gold-primary px-3.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>রসিদ দেখুন / Receipt</span>
                        </button>
                      )}

                      <a
                        href={`https://wa.me/91${BRAND.payment?.whatsappPhone || '8145775413'}?text=${encodeURIComponent(
                          `Hello BCA STUDY POINT,\nInquiry about Order ${ord.orderId} (₹${ord.totalAmount}).\nRef: ${cleanRef || 'Screenshot'}\nStudent Name: ${ord.studentName || 'Student'}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp Help</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Official Payment Receipt Modal */}
      <PaymentReceiptModal
        order={selectedReceiptOrder}
        isOpen={!!selectedReceiptOrder}
        onClose={() => setSelectedReceiptOrder(null)}
      />
    </div>
  );
};
