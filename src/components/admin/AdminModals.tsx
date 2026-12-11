import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Phone,
  Mail,
  BookOpen,
  Package,
  Calendar,
  ShoppingBag,
  Laptop,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  Trash2,
  Image as ImageIcon,
} from 'lucide-react';
import type { CustomerSummary, Order } from '../../types';
import { formatDateTimeIST, formatDateIST, formatInr } from './adminTypes';

export const OrderStatusBadge: React.FC<{ status: Order['paymentStatus'] | string }> = ({ status }) => {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" />
        Verified
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
        <Clock className="w-3 h-3" />
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
      <XCircle className="w-3 h-3" />
      {status === 'rejected' ? 'Rejected' : 'Failed'}
    </span>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  isProcessing?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'danger',
  isProcessing = false,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 border border-red-100 shadow-2xl text-left text-[#111111]">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              tone === 'danger'
                ? 'bg-red-50 text-red-600 border-red-200'
                : 'bg-[#FFF1F2] text-[#B80D27] border-red-200'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-extrabold text-[#111111]">{title}</h3>
            <p className="text-xs sm:text-sm text-neutral-600 mt-1 leading-relaxed">{description}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-5 pt-4 border-t border-neutral-200">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${
              tone === 'danger'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'btn-gold-primary'
            }`}
          >
            {isProcessing ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface RejectOrderModalProps {
  order: Order | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

export const RejectOrderModal: React.FC<RejectOrderModalProps> = ({
  order,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [reason, setReason] = useState('Fake payment receipt / Screenshot not received');

  useEffect(() => {
    if (order) {
      setReason('Fake payment receipt / Screenshot not received');
    }
  }, [order]);

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 border border-red-100 shadow-2xl text-left text-[#111111]">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200">
          <div>
            <h3 className="text-base font-extrabold text-[#111111]">Reject Payment</h3>
            <p className="text-xs text-[#B80D27] mt-0.5 font-mono font-bold">{order.orderId}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-[#111111] hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(reason.trim() || 'Rejected by Admin');
          }}
          className="space-y-4"
        >
          <div className="bg-[#FFF5F6] rounded-xl p-3 border border-red-100 text-xs space-y-1">
            <div className="font-bold text-[#111111]">{order.studentName}</div>
            <div className="text-neutral-600">
              Mobile: {order.studentMobile || '—'} · Amount:{' '}
              <span className="font-bold text-[#B80D27]">{formatInr(order.totalAmount)}</span>
            </div>
            <div className="font-mono text-neutral-500">
              Ref: {order.paymentReference || 'Screenshot Verification'}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1.5">
              Rejection Reason
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this payment is rejected..."
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#B80D27]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Rejecting...' : 'Confirm Reject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
  onApprove: (orderId: string) => void;
  onRejectClick: (order: Order) => void;
  onDeleteClick: (order: Order) => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  onClose,
  onApprove,
  onRejectClick,
  onDeleteClick,
}) => {
  if (!order) return null;

  const cleanMobile = (order.studentMobile || '').replace(/\D/g, '');
  const whatsappHref = cleanMobile
    ? `https://wa.me/91${cleanMobile}?text=${encodeURIComponent(
        `Hello ${order.studentName}, regarding your BCA STUDY POINT Order ${order.orderId} (${formatInr(
          order.totalAmount
        )}).`
      )}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-red-100 shadow-2xl overflow-hidden text-left my-auto text-[#111111]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#C8102E] to-[#9E0B22] text-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-100 block">
              Order Details
            </span>
            <h3 className="text-base sm:text-lg font-black font-mono">{order.orderId}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Status + Amount Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FFF5F6] border border-red-100">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={order.paymentStatus} />
                {order.packageName && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white text-[#9E0B22] border border-red-200">
                    {order.packageName}
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-600">
                Placed: {formatDateTimeIST(order.createdAt)}
                {order.verifiedAt ? ` · Verified: ${formatDateTimeIST(order.verifiedAt)}` : ''}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                Total Amount
              </span>
              <span className="text-2xl font-black text-[#B80D27] tabular-nums">
                {formatInr(order.totalAmount)}
              </span>
            </div>
          </div>

          {/* Customer Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                Customer Information
              </span>
              <div className="text-sm font-bold text-[#111111]">{order.studentName}</div>
              <div className="text-xs text-neutral-700 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#B80D27]" />
                <span>{order.studentMobile || '—'}</span>
              </div>
              <div className="text-xs text-neutral-700 flex items-center gap-1.5 break-all">
                <Mail className="w-3.5 h-3.5 text-[#B80D27] shrink-0" />
                <span>{order.studentEmail || '—'}</span>
              </div>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  <span>Message on WhatsApp</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                Payment Verification
              </span>
              <div className="text-xs text-neutral-700">
                Reference:{' '}
                <code className="font-mono font-bold text-[#9E0B22] bg-[#FFF1F2] px-1.5 py-0.5 rounded border border-red-200">
                  {order.paymentReference || 'WhatsApp Screenshot'}
                </code>
              </div>
              <div className="text-xs text-neutral-700">
                Method:{' '}
                <span className="font-semibold text-[#111111]">
                  {order.paymentMethod || 'UPI / Screenshot Verification'}
                </span>
              </div>
              {order.rejectionReason && (
                <div className="text-xs text-red-700 font-semibold mt-1">
                  Rejection Reason: {order.rejectionReason}
                </div>
              )}
            </div>
          </div>

          {/* Payment Screenshot Preview if Uploaded */}
          {order.paymentScreenshotUrl && (
            <div className="p-3.5 rounded-xl bg-[#FFF5F6] border border-red-200 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#9E0B22]">
                <span className="flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#B80D27]" />
                  Attached Payment Screenshot
                </span>
                <a
                  href={order.paymentScreenshotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-[#B80D27] hover:underline inline-flex items-center gap-1"
                >
                  <span>Open Full Size</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <img
                src={order.paymentScreenshotUrl}
                alt="Payment Screenshot"
                className="max-h-60 rounded-lg border border-neutral-200 object-contain bg-white"
              />
            </div>
          )}

          {/* Purchased Subjects Breakdown */}
          <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
            <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 text-xs font-bold text-[#111111] flex items-center justify-between">
              <span>Subjects Included ({order.items?.length || 0})</span>
              <span>Line Price</span>
            </div>
            <div className="divide-y divide-neutral-200">
              {(order.items || []).map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="px-4 py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-[#B80D27] mr-2">
                      {item.subjectCode}
                    </span>
                    <span className="font-semibold text-[#111111]">{item.subjectName}</span>
                  </div>
                  <span className="font-bold text-[#111111] tabular-nums">
                    {formatInr(item.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => {
                onClose();
                onDeleteClick(order);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Order</span>
            </button>

            <div className="flex items-center gap-2">
              {order.paymentStatus !== 'rejected' && order.paymentStatus !== 'failed' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRejectClick(order);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer"
                >
                  Reject Payment
                </button>
              )}
              {order.paymentStatus !== 'verified' && (
                <button
                  type="button"
                  onClick={() => {
                    onApprove(order.orderId);
                    onClose();
                  }}
                  className="btn-gold-primary px-4 py-2 rounded-xl text-xs font-black shadow-sm cursor-pointer"
                >
                  Verify &amp; Activate Access
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CustomerProfileModalProps {
  customer: CustomerSummary | null;
  onClose: () => void;
  onSelectOrder: (order: Order) => void;
  onDeleteCustomerClick?: (customer: CustomerSummary) => void;
}

export const CustomerProfileModal: React.FC<CustomerProfileModalProps> = ({
  customer,
  onClose,
  onSelectOrder,
  onDeleteCustomerClick,
}) => {
  if (!customer) return null;

  const cleanMobile = (customer.mobile || '').replace(/\D/g, '');
  const whatsappHref = cleanMobile
    ? `https://wa.me/91${cleanMobile}?text=${encodeURIComponent(
        `Hello ${customer.fullName}, greetings from BCA STUDY POINT!`
      )}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-red-100 shadow-2xl overflow-hidden text-left my-auto text-[#111111]">
        {/* Top Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#C8102E] to-[#9E0B22] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/30 text-white flex items-center justify-center font-black text-lg shrink-0">
              {(customer.fullName || 'S').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-100 block">
                Customer Profile
              </span>
              <h3 className="text-base sm:text-xl font-black truncate">{customer.fullName}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Contact + KPI Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2 p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  Student Contact &amp; Registration
                </span>
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold hover:bg-emerald-100"
                  >
                    <Phone className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#111111]">
                  <Phone className="w-3.5 h-3.5 text-[#B80D27] shrink-0" />
                  <span className="font-semibold">{customer.mobile || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-[#111111] break-all">
                  <Mail className="w-3.5 h-3.5 text-[#B80D27] shrink-0" />
                  <span className="font-semibold">{customer.email || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-neutral-600">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>Registered: {formatDateIST(customer.registeredAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-neutral-600">
                  <User className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>
                    ID: <span className="font-mono text-[11px]">{customer.customerId}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF5F6] border border-red-200 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9E0B22]">
                Lifetime Summary
              </span>
              <div className="mt-2">
                <div className="text-2xl font-black text-[#B80D27] tabular-nums">
                  {formatInr(customer.totalAmountSpent)}
                </div>
                <div className="text-xs text-neutral-700 font-semibold mt-0.5 tabular-nums">
                  {customer.purchasedSubjectCount} Subjects · {customer.totalOrders} Orders
                </div>
                <div className="text-[11px] text-neutral-500 mt-1">
                  Last Purchase: {formatDateIST(customer.lastPurchaseDate)}
                </div>
              </div>
            </div>
          </div>

          {/* Packages + Connected Device */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <Package className="w-4 h-4 text-[#B80D27]" />
                <span>Purchased Packages</span>
              </div>
              {customer.purchasedPackageNames.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {customer.purchasedPackageNames.map((pkg, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#FFF1F2] text-[#9E0B22] border border-red-200"
                    >
                      {pkg}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-500">No package orders recorded yet.</p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <Laptop className="w-4 h-4 text-[#B80D27]" />
                <span>Bound Reading Device</span>
              </div>
              {customer.deviceInfo ? (
                <div className="text-xs text-neutral-700 space-y-0.5">
                  <div className="font-semibold text-[#111111]">
                    {customer.deviceInfo.os} · {customer.deviceInfo.browser}
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    Status:{' '}
                    <span className="font-bold uppercase text-[#B80D27]">
                      {customer.deviceInfo.registrationStatus}
                    </span>{' '}
                    · Last Seen: {formatDateTimeIST(customer.deviceInfo.lastSeenAt)}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-neutral-500">No active device bound yet.</p>
              )}
            </div>
          </div>

          {/* All Purchased Subjects */}
          <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
            <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
              <span className="text-xs font-bold text-[#111111] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#B80D27]" />
                Purchased Products / Subjects ({customer.purchasedSubjectCount})
              </span>
            </div>
            {customer.purchasedProducts.length > 0 ? (
              <div className="divide-y divide-neutral-200">
                {customer.purchasedProducts.map((subj) => (
                  <div
                    key={subj.productId}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[#B80D27] mr-2">
                        {subj.subjectCode || subj.productId}
                      </span>
                      <span className="font-semibold text-[#111111]">{subj.subjectName}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          subj.accessStatus === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : subj.accessStatus === 'pending'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {subj.accessStatus}
                      </span>
                      <span className="font-bold text-[#111111] tabular-nums">
                        {formatInr(subj.price)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-4 py-6 text-center text-xs text-neutral-500">
                This registered student has not purchased any subjects yet.
              </div>
            )}
          </div>

          {/* Complete Order History */}
          <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white">
            <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 flex items-center gap-1.5 text-xs font-bold text-[#111111]">
              <ShoppingBag className="w-4 h-4 text-[#B80D27]" />
              <span>Order History ({customer.orderHistory.length})</span>
            </div>
            {customer.orderHistory.length > 0 ? (
              <div className="divide-y divide-neutral-200">
                {customer.orderHistory.map((ord) => (
                  <div
                    key={ord.orderId}
                    onClick={() => onSelectOrder(ord)}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs hover:bg-[#FFF5F6] cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="font-mono font-bold text-[#111111]">{ord.orderId}</div>
                      <div className="text-[11px] text-neutral-500">
                        {formatDateTimeIST(ord.createdAt)} · {ord.items?.length || 0} subjects ·{' '}
                        {ord.paymentReference || 'Screenshot'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <OrderStatusBadge status={ord.paymentStatus} />
                      <span className="font-black text-[#B80D27] tabular-nums">
                        {formatInr(ord.totalAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-4 py-6 text-center text-xs text-neutral-500">
                No order history available.
              </div>
            )}
          </div>

          {onDeleteCustomerClick && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-200">
              <p className="text-[11px] text-neutral-500">
                Removing this customer deletes their profile, orders, PDF access &amp; bound device.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDeleteCustomerClick(customer);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Customer</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
