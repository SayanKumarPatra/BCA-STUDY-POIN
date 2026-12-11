import React from 'react';
import {
  ShoppingBag,
  IndianRupee,
  Users,
  BookOpen,
  Tag,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  ArrowUpRight,
  Image as ImageIcon,
  BarChart3,
} from 'lucide-react';
import type { AdminDashboardStats, Order } from '../../types';
import type { AdminNavTab, DateRangePreset } from './adminTypes';
import { formatDateTimeIST, formatInr } from './adminTypes';
import { OrderStatusBadge } from './AdminModals';

interface AdminDashboardViewProps {
  stats: AdminDashboardStats | null;
  pendingOrders: Order[];
  recentOrders?: Order[];
  buyersCount?: number;
  dateRange: DateRangePreset;
  customStartDate: string;
  customEndDate: string;
  onChangeDateRange: (range: DateRangePreset) => void;
  onChangeCustomDates: (start: string, end: string) => void;
  onNavigateTab: (tab: AdminNavTab) => void;
  onSelectOrder: (order: Order) => void;
  onApproveOrder: (orderId: string) => void;
  onRejectOrderClick: (order: Order) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  stats,
  pendingOrders,
  recentOrders = [],
  buyersCount = 0,
  dateRange,
  customStartDate,
  customEndDate,
  onChangeDateRange,
  onChangeCustomDates,
  onNavigateTab,
  onSelectOrder,
  onApproveOrder,
  onRejectOrderClick,
}) => {
  const s = stats || {
    todaySales: 0,
    todayRevenue: 0,
    todayOrders: 0,
    todayPendingOrders: 0,
    todayPendingRevenue: 0,
    filteredSales: 0,
    filteredRevenue: 0,
    totalOrders: 0,
    verifiedOrders: 0,
    pendingOrders: 0,
    rejectedOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalStudents: 0,
    totalSubjects: 0,
    publishedSubjects: 0,
    activeOffersCount: 0,
    activeDevices: 0,
    salesSeries: [],
  };

  const todayOrdersTotal = s.todayOrders ?? s.todaySales;
  const todayPendingCount = s.todayPendingOrders ?? 0;
  const todayPendingAmt = s.todayPendingRevenue ?? 0;

  const kpiCards = [
    {
      label: "Today's Sales",
      value: String(s.todaySales),
      sub:
        todayPendingCount > 0
          ? `${todayOrdersTotal} ordered today (${todayPendingCount} pending)`
          : `${todayOrdersTotal} ordered today · ${s.filteredSales} in range`,
      icon: ShoppingBag,
      tab: 'orders' as AdminNavTab,
    },
    {
      label: 'Total Revenue',
      value: formatInr(s.totalRevenue),
      sub:
        todayPendingAmt > 0
          ? `Today ${formatInr(s.todayRevenue)} · +${formatInr(todayPendingAmt)} pending`
          : `Today ${formatInr(s.todayRevenue)} · ${formatInr(s.filteredRevenue)} in range`,
      icon: IndianRupee,
      tab: 'reports' as AdminNavTab,
    },
    {
      label: 'Total Orders',
      value: String(s.totalOrders),
      sub: `${s.verifiedOrders} verified · ${s.pendingOrders} pending`,
      icon: CheckCircle2,
      tab: 'orders' as AdminNavTab,
    },
    {
      label: 'Users & Buyers',
      value: String(s.totalCustomers),
      sub: `${buyersCount} paid buyers · ${s.activeDevices} active devices`,
      icon: Users,
      tab: 'customers' as AdminNavTab,
    },
    {
      label: 'Total Products',
      value: String(s.totalSubjects),
      sub: `${s.publishedSubjects} published on storefront`,
      icon: BookOpen,
      tab: 'products' as AdminNavTab,
    },
    {
      label: 'Active Offers',
      value: String(s.activeOffersCount),
      sub: `${s.rejectedOrders} rejected orders`,
      icon: Tag,
      tab: 'offers' as AdminNavTab,
    },
  ];

  const series = s.salesSeries || [];
  const maxRevenue = Math.max(1, ...series.map((d) => d.revenue));

  return (
    <div className="space-y-5">
      {/* Date Filter Bar */}
      <div className="liquid-glass-card rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FFF1F2] border border-red-200 text-[#B80D27] flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#111111]">Business Overview</h2>
            <p className="text-[11px] text-neutral-500">
              Live figures from database · IST timezone (Asia/Kolkata)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: '7days', label: 'Last 7 Days' },
              { id: 'month', label: 'This Month' },
              { id: 'all', label: 'All Time' },
              { id: 'custom', label: 'Custom' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeDateRange(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                dateRange === opt.id
                  ? 'btn-gold-primary shadow-xs'
                  : 'bg-neutral-50 text-neutral-700 hover:text-[#B80D27] border border-neutral-200 hover:border-red-200 hover:bg-[#FFF5F6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {dateRange === 'custom' && (
          <div className="w-full flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-200 text-xs">
            <label className="text-neutral-700 font-semibold">From:</label>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => onChangeCustomDates(e.target.value, customEndDate)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light]"
            />
            <label className="text-neutral-700 font-semibold">To:</label>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => onChangeCustomDates(customStartDate, e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light]"
            />
          </div>
        )}
      </div>

      {/* 6 Real KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="liquid-glass-card rounded-2xl p-4 flex flex-col justify-between text-left hover:border-[#B80D27]/45 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  {card.label}
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#FFF1F2] border border-red-200 text-[#B80D27] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 w-full">
                <div className="text-2xl font-black text-[#111111] tabular-nums tracking-tight">
                  {card.value}
                </div>
                <div className="text-[11px] text-neutral-500 mt-1 truncate">{card.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Pending Approvals Alert Bar */}
      {pendingOrders.length > 0 && (
        <div className="bg-white rounded-2xl border border-red-200 shadow-xs overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-[#FFF1F2] border-b border-red-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#B80D27] animate-pulse" />
              <h3 className="text-xs sm:text-sm font-black text-[#9E0B22]">
                Pending Payment Approvals ({pendingOrders.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-bold text-[#B80D27] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Manage All Orders</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-neutral-200">
            {pendingOrders.slice(0, 4).map((ord) => (
              <div
                key={ord.orderId}
                className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[#FFF5F6]/60 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-[#B80D27]">{ord.orderId}</span>
                    <span className="text-xs font-bold text-[#111111] truncate">
                      {ord.studentName}
                    </span>
                    <span className="text-xs text-neutral-500">({ord.studentMobile})</span>
                  </div>
                  <div className="text-[11px] text-neutral-600 mt-0.5">
                    Ref: <code className="font-mono text-[#9E0B22] font-semibold">{ord.paymentReference || 'Screenshot'}</code> ·{' '}
                    {ord.items?.length || 0} subjects ·{' '}
                    <span className="font-bold text-[#111111]">{formatInr(ord.totalAmount)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectOrder(ord)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectOrderClick(ord)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer flex items-center gap-1"
                  >
                    <XCircle className="w-3 h-3" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveOrder(ord.orderId)}
                    className="btn-gold-primary px-3 py-1.5 rounded-lg text-[11px] font-black cursor-pointer flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full-Width Verified Revenue Trend + Quick Shortcuts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 liquid-glass-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#111111]">Verified Revenue Trend</h3>
              <p className="text-[11px] text-neutral-500">
                Real daily verified collections for the selected window
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF1F2] text-[#9E0B22] border border-red-200 tabular-nums">
              Period Total: {formatInr(s.filteredRevenue)}
            </span>
          </div>

          {series.length > 0 ? (
            <div className="space-y-3">
              <div className="h-52 flex items-end gap-1.5 sm:gap-2 pt-4 pb-1 px-1 border-b border-neutral-200 overflow-x-auto">
                {series.map((pt) => {
                  const pct =
                    pt.revenue > 0 ? Math.max(8, Math.round((pt.revenue / maxRevenue) * 100)) : 3;
                  return (
                    <div
                      key={pt.date}
                      className="flex-1 min-w-[26px] flex flex-col items-center justify-end h-full group"
                      title={`${pt.label}: ${formatInr(pt.revenue)} (${pt.sales} sales)`}
                    >
                      <span className="text-[10px] font-bold text-[#B80D27] tabular-nums opacity-0 group-hover:opacity-100 transition-opacity mb-1">
                        {pt.revenue > 0 ? formatInr(pt.revenue) : ''}
                      </span>
                      <div
                        style={{ height: `${pct}%` }}
                        className={`w-full max-w-[38px] rounded-t-lg transition-all ${
                          pt.revenue > 0
                            ? 'bg-gradient-to-t from-[#9E0B22] via-[#C8102E] to-[#E11D48] shadow-xs'
                            : 'bg-neutral-200'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-1 text-[10px] text-neutral-500 font-medium overflow-x-auto">
                {series.map((pt) => (
                  <span key={pt.date} className="flex-1 min-w-[26px] text-center truncate">
                    {pt.label}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-52 flex items-center justify-center text-xs text-neutral-400">
              No sales data in the selected window yet.
            </div>
          )}
        </div>

        {/* Clean Quick Management Shortcuts */}
        <div className="xl:col-span-4 liquid-glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#111111]">Quick Management</h3>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Jump straight to any section to manage live website data
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2.5">
            {(
              [
                {
                  tab: 'orders' as AdminNavTab,
                  title: 'Orders & Sales',
                  sub: `${s.verifiedOrders} verified · ${s.pendingOrders} pending`,
                  icon: ShoppingBag,
                },
                {
                  tab: 'customers' as AdminNavTab,
                  title: 'Customer Directory',
                  sub: `${s.totalCustomers} registered / buyers`,
                  icon: Users,
                },
                {
                  tab: 'banners' as AdminNavTab,
                  title: 'Sliding Hero Banners',
                  sub: 'Update live homepage slides',
                  icon: ImageIcon,
                },
                {
                  tab: 'reports' as AdminNavTab,
                  title: 'Analytics & Reports',
                  sub: 'Subject & bundle performance',
                  icon: BarChart3,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigateTab(item.tab)}
                  className="w-full p-3 rounded-xl bg-neutral-50 hover:bg-[#FFF5F6] border border-neutral-200 hover:border-red-200 flex items-center justify-between gap-3 transition-all cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#FFF1F2] border border-red-200 text-[#B80D27] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111111] truncate">{item.title}</div>
                      <div className="text-[11px] text-neutral-500 truncate">{item.sub}</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#B80D27] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Purchases & Latest Transactions */}
      <div className="liquid-glass-card rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-[#FFF5F6] border-b border-red-100 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111111]">Recent Purchases &amp; Latest Transactions</h3>
            <p className="text-[11px] text-neutral-600">
              Latest real orders from database — click any row to inspect proof &amp; subjects
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-bold text-[#B80D27] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>View All ({s.totalOrders})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentOrders.length > 0 ? (
          <div className="divide-y divide-neutral-200">
            {recentOrders.slice(0, 6).map((ord) => (
              <div
                key={ord.orderId}
                onClick={() => onSelectOrder(ord)}
                className="px-4 sm:px-5 py-3 hover:bg-[#FFF5F6]/70 cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#B80D27]">{ord.orderId}</span>
                    <span className="text-xs font-bold text-[#111111] truncate">{ord.studentName}</span>
                    <span className="text-[11px] text-neutral-500 truncate">
                      {ord.studentEmail || ord.studentMobile || '—'}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-600 mt-0.5 truncate">
                    {ord.packageName || `${ord.items?.length || ord.selectedProductIds?.length || 0} Subjects`} ·{' '}
                    Ref: <span className="font-mono text-neutral-700 font-semibold">{ord.paymentReference || 'Screenshot'}</span> ·{' '}
                    {formatDateTimeIST(ord.createdAt)}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="font-black text-sm text-[#111111] tabular-nums">
                    {formatInr(ord.totalAmount)}
                  </span>
                  <OrderStatusBadge status={ord.paymentStatus} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-neutral-500">
            No transactions loaded yet.
          </div>
        )}
      </div>
    </div>
  );
};
