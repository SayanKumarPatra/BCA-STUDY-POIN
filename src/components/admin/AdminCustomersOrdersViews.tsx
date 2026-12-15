import React, { useState, useMemo } from 'react';
import {
  Search,
  Download,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  Phone,
  BookOpen,
  Calendar,
} from 'lucide-react';
import type { CustomerSummary, Order } from '../../types';
import { LANGUAGE_SUBJECT_IDS, SPECIALIZATION_SUBJECT_IDS } from '../../constants/packageConfig';
import { FALLBACK_PRODUCTS } from '../../constants/fallbackProducts';
import { exportCsv, formatDateIST, formatDateTimeIST, formatInr } from './adminTypes';
import { OrderStatusBadge } from './AdminModals';

const FRIENDLY_PAPER_NAMES: Record<string, string> = {
  'prod-bca-aec3-bengali': 'Bengali AEC-3',
  'prod-bca-aec3-sanskrit': 'Sanskrit AEC-3',
  'prod-spec-ai': 'Artificial Intelligence (AI)',
  'prod-spec-ml': 'Machine Learning (ML)',
  'prod-spec-ds': 'Data Science (DS)',
  'prod-spec-cs': 'Cyber Security (CS)',
  'prod-spec-iot': 'ITES & IoT (ITES)',
};

const LANGUAGE_ID_SET = new Set<string>(LANGUAGE_SUBJECT_IDS);
const SPECIALIZATION_ID_SET = new Set<string>(SPECIALIZATION_SUBJECT_IDS);
const FALLBACK_PRODUCT_MAP = new Map(FALLBACK_PRODUCTS.map((p) => [p.id, p]));

function getOrderPaperColumns(order: Order): { languagePaper: string; specializationPaper: string } {
  const languagePapers: string[] = [];
  const specializationPapers: string[] = [];
  const seenLang = new Set<string>();
  const seenSpec = new Set<string>();

  const classifyAndAdd = (productId: string, subjectCode?: string, subjectName?: string) => {
    const id = (productId || '').trim();
    const code = (subjectCode || '').trim().toUpperCase();
    const name = (subjectName || '').trim();
    const nameUpper = name.toUpperCase();
    const fallback = FALLBACK_PRODUCT_MAP.get(id);
    const label = FRIENDLY_PAPER_NAMES[id] || name || fallback?.subjectName || code || id;

    const isLanguage =
      LANGUAGE_ID_SET.has(id) ||
      id.includes('aec3') ||
      code.startsWith('AEC') ||
      nameUpper.includes('BENGALI') ||
      nameUpper.includes('SANSKRIT');

    const isSpecialization =
      SPECIALIZATION_ID_SET.has(id) ||
      id.startsWith('prod-spec-') ||
      code.startsWith('SPEC') ||
      fallback?.paperType === 'specialization';

    if (isLanguage && label && !seenLang.has(label.toLowerCase())) {
      seenLang.add(label.toLowerCase());
      languagePapers.push(label);
    }
    if (isSpecialization && label && !seenSpec.has(label.toLowerCase())) {
      seenSpec.add(label.toLowerCase());
      specializationPapers.push(label);
    }
  };

  (order.items || []).forEach((it) => {
    classifyAndAdd(it.productId, it.subjectCode, it.subjectName);
  });

  if (languagePapers.length === 0 || specializationPapers.length === 0) {
    (order.selectedProductIds || []).forEach((pid) => {
      const fb = FALLBACK_PRODUCT_MAP.get(pid);
      classifyAndAdd(pid, fb?.subjectCode, fb?.subjectName);
    });
  }

  return {
    languagePaper: languagePapers.join(', '),
    specializationPaper: specializationPapers.join(', '),
  };
}

interface AdminOrdersViewProps {
  orders: Order[];
  onApproveOrder: (orderId: string) => void;
  onRejectOrderClick: (order: Order) => void;
  onDeleteOrderClick: (order: Order) => void;
  onSelectOrder: (order: Order) => void;
}

export const AdminOrdersView: React.FC<AdminOrdersViewProps> = ({
  orders,
  onApproveOrder,
  onRejectOrderClick,
  onDeleteOrderClick,
  onSelectOrder,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'amount_desc' | 'pending_first'>('newest');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orders.filter((o) => {
      if (statusFilter === 'pending' && o.paymentStatus !== 'pending') return false;
      if (statusFilter === 'verified' && o.paymentStatus !== 'verified') return false;
      if (statusFilter === 'rejected' && o.paymentStatus !== 'rejected' && o.paymentStatus !== 'failed') {
        return false;
      }

      if (dateFrom) {
        const d = (o.createdAt || '').slice(0, 10);
        if (d < dateFrom) return false;
      }
      if (dateTo) {
        const d = (o.createdAt || '').slice(0, 10);
        if (d > dateTo) return false;
      }

      if (!q) return true;
      return (
        (o.orderId || '').toLowerCase().includes(q) ||
        (o.studentName || '').toLowerCase().includes(q) ||
        (o.studentMobile || '').toLowerCase().includes(q) ||
        (o.studentEmail || '').toLowerCase().includes(q) ||
        (o.paymentReference || '').toLowerCase().includes(q) ||
        (o.items || []).some((it) => (it.subjectName || '').toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
      }
      if (sortBy === 'amount_desc') {
        return (Number(b.totalAmount) || 0) - (Number(a.totalAmount) || 0);
      }
      if (sortBy === 'pending_first') {
        const rank = (s: string) => (s === 'pending' ? 0 : s === 'verified' ? 1 : 2);
        const diff = rank(a.paymentStatus) - rank(b.paymentStatus);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [orders, search, statusFilter, sortBy, dateFrom, dateTo]);

  const filteredVerifiedRevenue = useMemo(
    () =>
      filtered
        .filter((o) => o.paymentStatus === 'verified')
        .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0),
    [filtered]
  );

  const counts = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter((o) => o.paymentStatus === 'pending').length,
      verified: orders.filter((o) => o.paymentStatus === 'verified').length,
      rejected: orders.filter((o) => o.paymentStatus === 'rejected' || o.paymentStatus === 'failed').length,
    };
  }, [orders]);

  const handleExport = () => {
    exportCsv(
      `bca_orders_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Order ID',
        'Date',
        'Customer Name',
        'Language Paper',
        'Specialization Paper',
        'Mobile',
        'Email',
        'Subjects',
        'Package',
        'Reference',
        'Amount',
        'Status',
      ],
      filtered.map((o) => {
        const { languagePaper, specializationPaper } = getOrderPaperColumns(o);
        return [
          o.orderId,
          formatDateTimeIST(o.createdAt),
          o.studentName,
          languagePaper || '—',
          specializationPaper || '—',
          o.studentMobile || '',
          o.studentEmail || '',
          (o.items || []).map((i) => i.subjectCode || i.subjectName).join('; '),
          o.packageName || 'Custom Selection',
          o.paymentReference || 'Screenshot',
          o.totalAmount,
          o.paymentStatus,
        ];
      })
    );
  };

  return (
    <div className="space-y-4 w-full min-w-0">
      {/* Header & Controls */}
      <div className="liquid-glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-[#111111]">Orders &amp; Sales</h2>
            <p className="text-xs text-neutral-500">
              Check customer screenshots, inspect purchased subjects, approve or reject orders.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#9E0B22] bg-[#FFF1F2] hover:bg-red-100 border border-red-200 cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Status Tabs + Search + Date Filter */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'verified', label: `Verified (${counts.verified})` },
                { id: 'rejected', label: `Rejected (${counts.rejected})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === t.id
                    ? 'btn-gold-primary shadow-xs'
                    : 'bg-neutral-50 text-neutral-700 hover:text-[#B80D27] border border-neutral-200 hover:bg-[#FFF5F6]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="relative flex-1 min-w-[180px] sm:w-60 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order ID, name, mobile..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#B80D27]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light] max-w-full"
                title="From Date"
              />
              <span className="text-neutral-400">—</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light] max-w-full"
                title="To Date"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort orders"
              className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-300 text-[#111111] text-xs font-semibold focus:outline-none focus:border-[#B80D27] cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="pending_first">Sort: Pending First</option>
              <option value="amount_desc">Sort: Highest Amount</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-200 text-[11px] text-neutral-600">
          <span>
            Showing <strong className="text-[#111111] tabular-nums">{filtered.length}</strong> of{' '}
            <strong className="text-[#111111] tabular-nums">{orders.length}</strong> orders
          </span>
          <span>
            Verified in view:{' '}
            <strong className="text-[#B80D27] tabular-nums">{formatInr(filteredVerifiedRevenue)}</strong>
          </span>
        </div>
      </div>

      {/* Viewport-Safe Orders List */}
      <div className="liquid-glass-card rounded-2xl overflow-hidden">
        {/* Desktop Header Bar */}
        <div className="hidden xl:flex xl:items-center gap-3 px-4 py-3 bg-[#FFF5F6] border-b border-red-100 text-[11px] font-bold uppercase tracking-wider text-[#9E0B22]">
          <div className="flex-1 min-w-0 grid grid-cols-12 gap-2.5 items-center">
            <div className="col-span-2">Order &amp; Date</div>
            <div className="col-span-2">Customer</div>
            <div className="col-span-2">Language Paper</div>
            <div className="col-span-2">Specialization Paper</div>
            <div className="col-span-3">Subjects &amp; Proof</div>
            <div className="col-span-1 text-right">Amount</div>
          </div>
          <div className="w-[210px] shrink-0 text-right">Status &amp; Actions</div>
        </div>

        <div className="divide-y divide-neutral-200">
          {filtered.map((ord) => {
            const { languagePaper, specializationPaper } = getOrderPaperColumns(ord);
            return (
              <div
                key={ord.orderId}
                onClick={() => onSelectOrder(ord)}
                className="p-3.5 sm:px-4 sm:py-3.5 hover:bg-[#FFF5F6]/70 cursor-pointer transition-colors flex flex-col xl:flex-row xl:items-center justify-between gap-3"
              >
                {/* Left 100%-contained Info Grid */}
                <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-2.5 items-center">
                  {/* Order ID + Date */}
                  <div className="xl:col-span-2 min-w-0">
                    <div className="font-mono font-bold text-xs text-[#B80D27] truncate">{ord.orderId}</div>
                    <div className="text-[11px] text-neutral-500 truncate">{formatDateTimeIST(ord.createdAt)}</div>
                  </div>

                  {/* Customer */}
                  <div className="xl:col-span-2 min-w-0">
                    <div className="font-bold text-xs text-[#111111] truncate">{ord.studentName}</div>
                    <div className="text-[11px] text-neutral-500 truncate">
                      {ord.studentMobile || '—'} · {ord.studentEmail || '—'}
                    </div>
                  </div>

                  {/* Language Paper */}
                  <div className="xl:col-span-2 min-w-0">
                    <div className="xl:hidden text-[10px] font-bold uppercase tracking-wide text-neutral-500 mb-0.5">
                      Language Paper
                    </div>
                    {languagePaper ? (
                      <span
                        title={languagePaper}
                        className="inline-block max-w-full truncate px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
                      >
                        {languagePaper}
                      </span>
                    ) : (
                      <span className="text-xs text-neutral-400 font-medium">—</span>
                    )}
                  </div>

                  {/* Specialization Paper */}
                  <div className="xl:col-span-2 min-w-0">
                    <div className="xl:hidden text-[10px] font-bold uppercase tracking-wide text-neutral-500 mb-0.5">
                      Specialization Paper
                    </div>
                    {specializationPaper ? (
                      <span
                        title={specializationPaper}
                        className="inline-block max-w-full truncate px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200"
                      >
                        {specializationPaper}
                      </span>
                    ) : (
                      <span className="text-xs text-neutral-400 font-medium">—</span>
                    )}
                  </div>

                  {/* Subjects + Verification */}
                  <div className="xl:col-span-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-xs text-[#111111] truncate">
                        {ord.packageName || `${ord.items?.length || 0} Subject(s)`}
                      </span>
                      {ord.paymentScreenshotUrl ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          Screenshot
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-100 text-neutral-700 border border-neutral-200 truncate max-w-[110px]">
                          {ord.paymentReference || 'Manual'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-neutral-500 truncate mt-0.5">
                      {(ord.items || []).map((i) => i.subjectCode || i.subjectName).join(', ')}
                    </div>
                  </div>

                  {/* Amount + Status (Compact) */}
                  <div className="xl:col-span-1 flex sm:flex-col items-center sm:items-end justify-between gap-1 min-w-0">
                    <span className="font-black text-sm text-[#111111] tabular-nums">
                      {formatInr(ord.totalAmount)}
                    </span>
                    <div className="xl:hidden">
                      <OrderStatusBadge status={ord.paymentStatus} />
                    </div>
                  </div>
                </div>

                {/* Right Pinned Status + Action Buttons */}
                <div
                  className="xl:w-[210px] shrink-0 flex flex-wrap items-center justify-between xl:justify-end gap-1.5 pt-2.5 xl:pt-0 border-t xl:border-t-0 border-neutral-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="hidden xl:block mr-1">
                    <OrderStatusBadge status={ord.paymentStatus} />
                  </div>

                  <div className="inline-flex flex-wrap items-center gap-1.5 ml-auto">
                    <button
                      type="button"
                      onClick={() => onSelectOrder(ord)}
                      className="p-1.5 rounded-lg text-neutral-700 bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
                      title="Order Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    {ord.paymentStatus !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => onApproveOrder(ord.orderId)}
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
                        title="Approve Order"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Approve</span>
                      </button>
                    )}
                    {ord.paymentStatus !== 'rejected' && ord.paymentStatus !== 'failed' && (
                      <button
                        type="button"
                        onClick={() => onRejectOrderClick(ord)}
                        className="p-1.5 rounded-lg text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 cursor-pointer"
                        title="Reject Order"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteOrderClick(ord)}
                      className="p-1.5 rounded-lg text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer"
                      title="Delete Order"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-xs text-neutral-500">
              No matching orders found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface AdminCustomersViewProps {
  customers: CustomerSummary[];
  onSelectCustomer: (customer: CustomerSummary) => void;
  onDeleteCustomerClick: (customer: CustomerSummary) => void;
}

export const AdminCustomersView: React.FC<AdminCustomersViewProps> = ({
  customers,
  onSelectCustomer,
  onDeleteCustomerClick,
}) => {
  const [search, setSearch] = useState('');
  const [onlyBuyers, setOnlyBuyers] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'spent_desc' | 'subjects_desc' | 'name_asc'>('recent');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = customers.filter((c) => {
      if (onlyBuyers && c.purchasedSubjectCount === 0) return false;
      if (dateFrom && c.lastPurchaseDate) {
        if (c.lastPurchaseDate.slice(0, 10) < dateFrom) return false;
      } else if (dateFrom && !c.lastPurchaseDate) {
        return false;
      }
      if (dateTo && c.lastPurchaseDate) {
        if (c.lastPurchaseDate.slice(0, 10) > dateTo) return false;
      }
      if (!q) return true;
      return (
        (c.fullName || '').toLowerCase().includes(q) ||
        (c.mobile || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        c.purchasedProductNames.some((n) => n.toLowerCase().includes(q)) ||
        c.purchasedPackageNames.some((p) => p.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'spent_desc') return (b.totalAmountSpent || 0) - (a.totalAmountSpent || 0);
      if (sortBy === 'subjects_desc') return (b.purchasedSubjectCount || 0) - (a.purchasedSubjectCount || 0);
      if (sortBy === 'name_asc') return (a.fullName || '').localeCompare(b.fullName || '');
      const da = a.lastPurchaseDate || a.registeredAt || '';
      const db = b.lastPurchaseDate || b.registeredAt || '';
      return db.localeCompare(da);
    });
  }, [customers, search, onlyBuyers, sortBy, dateFrom, dateTo]);

  const handleExport = () => {
    exportCsv(
      `bca_customers_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Customer Name',
        'Mobile Number',
        'Email ID',
        'Registration Date',
        'Subjects Purchased',
        'Purchased Products',
        'Packages',
        'Total Spent',
        'Last Purchase Date',
      ],
      filtered.map((c) => [
        c.fullName,
        c.mobile || '',
        c.email || '',
        formatDateIST(c.registeredAt),
        c.purchasedSubjectCount,
        c.purchasedProductNames.join('; '),
        c.purchasedPackageNames.join('; '),
        c.totalAmountSpent,
        formatDateTimeIST(c.lastPurchaseDate),
      ])
    );
  };

  const buyersCount = useMemo(
    () => customers.filter((c) => c.purchasedSubjectCount > 0).length,
    [customers]
  );

  return (
    <div className="space-y-4 w-full min-w-0">
      {/* Header & Filters */}
      <div className="liquid-glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-[#111111]">
              Customer Directory ({customers.length})
            </h2>
            <p className="text-xs text-neutral-500">
              View every customer&apos;s name, mobile, email, subject count, purchased PDFs &amp; spend. Click any customer to inspect full profile.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#9E0B22] bg-[#FFF1F2] hover:bg-red-100 border border-red-200 cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyBuyers(false)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                !onlyBuyers
                  ? 'btn-gold-primary'
                  : 'bg-neutral-50 text-neutral-700 hover:text-[#B80D27] border border-neutral-200 hover:bg-[#FFF5F6]'
              }`}
            >
              All Customers ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => setOnlyBuyers(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                onlyBuyers
                  ? 'btn-gold-primary'
                  : 'bg-neutral-50 text-neutral-700 hover:text-[#B80D27] border border-neutral-200 hover:bg-[#FFF5F6]'
              }`}
            >
              With Purchases ({buyersCount})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="relative flex-1 min-w-[180px] sm:w-64 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, mobile, email, subject..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#B80D27]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <Calendar className="w-3.5 h-3.5 text-neutral-400 hidden sm:inline shrink-0" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light] max-w-full"
                title="Last Purchase From"
              />
              <span className="text-neutral-400">—</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light] max-w-full"
                title="Last Purchase To"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort customers"
              className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-300 text-[#111111] text-xs font-semibold focus:outline-none focus:border-[#B80D27] cursor-pointer"
            >
              <option value="recent">Sort: Latest Activity</option>
              <option value="spent_desc">Sort: Highest Spend</option>
              <option value="subjects_desc">Sort: Most Subjects</option>
              <option value="name_asc">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Viewport-Safe Customer List */}
      <div className="liquid-glass-card rounded-2xl overflow-hidden w-full">
        {/* Desktop Column Labels */}
        <div className="hidden xl:flex items-center justify-between gap-3 px-4 py-3 bg-[#FFF5F6] border-b border-red-100 text-[11px] font-bold uppercase tracking-wider text-[#9E0B22]">
          <div className="flex-1 min-w-0 grid grid-cols-12 gap-3">
            <div className="col-span-3">Customer</div>
            <div className="col-span-3">Mobile &amp; Email</div>
            <div className="col-span-4">Purchased Subjects</div>
            <div className="col-span-2 text-right">Spent &amp; Date</div>
          </div>
          <div className="w-[190px] shrink-0 text-right">Actions</div>
        </div>

        <div className="divide-y divide-neutral-200">
          {filtered.map((c) => {
            const cleanMobile = (c.mobile || '').replace(/\D/g, '');
            const previewProducts = c.purchasedProducts.slice(0, 2);
            const extraCount = Math.max(0, c.purchasedProducts.length - 2);

            return (
              <div
                key={c.customerId}
                onClick={() => onSelectCustomer(c)}
                className="p-3.5 sm:px-4 sm:py-3.5 hover:bg-[#FFF5F6]/70 cursor-pointer transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                {/* Left Flexible Info Grid */}
                <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-2.5 sm:gap-3 items-center">
                  {/* Customer Name */}
                  <div className="xl:col-span-3 min-w-0 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF1F2] border border-red-200 text-[#B80D27] font-black text-xs flex items-center justify-center shrink-0">
                      {(c.fullName || 'S').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-[#111111] truncate">
                        {c.fullName}
                      </div>
                      <div className="text-[10px] text-neutral-500 truncate">
                        Joined {formatDateIST(c.registeredAt)}
                      </div>
                    </div>
                  </div>

                  {/* Mobile & Email */}
                  <div className="xl:col-span-3 min-w-0">
                    <div className="font-semibold text-xs text-[#111111] tabular-nums truncate">
                      {c.mobile || '—'}
                    </div>
                    <div className="text-[11px] text-neutral-500 truncate" title={c.email || ''}>
                      {c.email || '—'}
                    </div>
                  </div>

                  {/* Purchased Subjects */}
                  <div className="xl:col-span-4 min-w-0">
                    {c.purchasedSubjectCount > 0 ? (
                      <div className="flex items-center flex-wrap gap-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF1F2] text-[#B80D27] border border-red-200 tabular-nums shrink-0">
                          <BookOpen className="w-3 h-3" />
                          {c.purchasedSubjectCount}
                        </span>
                        {previewProducts.map((p) => (
                          <span
                            key={p.productId}
                            className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-neutral-100 border border-neutral-200 text-neutral-700 truncate max-w-[95px]"
                            title={p.subjectName}
                          >
                            {p.subjectCode || p.subjectName}
                          </span>
                        ))}
                        {extraCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold text-[#9E0B22] bg-[#FFF5F6] border border-red-200 shrink-0">
                            +{extraCount} more
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-neutral-400">No purchases yet</span>
                    )}
                  </div>

                  {/* Spent & Date */}
                  <div className="xl:col-span-2 min-w-0 flex sm:flex-col items-center sm:items-end justify-between gap-1 text-right">
                    <div className="font-black text-xs sm:text-sm text-[#111111] tabular-nums">
                      {formatInr(c.totalAmountSpent)}{' '}
                      <span className="text-[10px] font-normal text-neutral-500">
                        ({c.totalOrders})
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-500 truncate max-w-full">
                      {formatDateTimeIST(c.lastPurchaseDate || c.registeredAt)}
                    </div>
                  </div>
                </div>

                {/* Right Pinned Action Bar */}
                <div
                  className="shrink-0 flex items-center justify-end gap-1.5 pt-2.5 md:pt-0 border-t md:border-t-0 border-neutral-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  {cleanMobile && (
                    <a
                      href={`https://wa.me/91${cleanMobile}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 shrink-0"
                      title="WhatsApp Customer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectCustomer(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#9E0B22] bg-[#FFF1F2] hover:bg-red-100 border border-red-200 cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomerClick(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer shrink-0"
                    title="Delete Customer & Revoke Access"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-xs text-neutral-500">
              No customers match your filter criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
