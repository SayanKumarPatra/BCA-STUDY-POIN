import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  Settings,
  Layers,
  Laptop,
  History,
  RefreshCw,
  Trash2,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Monitor,
  ShieldCheck,
  KeyRound,
  Database,
  LogOut,
  X,
} from 'lucide-react';
import type { Semester, DeviceBinding, AdminAuditLog } from '../../types';
import { api } from '../../services/api';
import { exportCsv, formatDateTimeIST, formatInr, type DateRangePreset } from './adminTypes';
import { ConfirmModal } from './AdminModals';

// =========================================================================
// 1. REPORTS VIEW
// =========================================================================

interface AdminReportsViewProps {
  dateRange: DateRangePreset;
  customStartDate: string;
  customEndDate: string;
  onChangeDateRange: (range: DateRangePreset) => void;
  onChangeCustomDates: (start: string, end: string) => void;
}

export const AdminReportsView: React.FC<AdminReportsViewProps> = ({
  dateRange,
  customStartDate,
  customEndDate,
  onChangeDateRange,
  onChangeCustomDates,
}) => {
  const [report, setReport] = useState<{
    summary: {
      totalOrders: number;
      verifiedOrders: number;
      pendingOrders: number;
      rejectedOrders: number;
      totalRevenue: number;
      averageOrderValue: number;
    };
    topSubjects: Array<{ productId: string; subjectCode: string; subjectName: string; count: number }>;
    packageBreakdown: Array<{ packageName: string; count: number; revenue: number }>;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getAdminReports({
        range: dateRange,
        startDate: customStartDate,
        endDate: customEndDate,
      })
      .then((res) => setReport(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [dateRange, customStartDate, customEndDate]);

  const handleExportReport = () => {
    if (!report) return;
    exportCsv(
      `bca_sales_report_${dateRange}.csv`,
      ['Subject Code', 'Subject Name', 'Units Sold'],
      report.topSubjects.map((s) => [s.subjectCode, s.subjectName, s.count])
    );
  };

  const maxSubj = Math.max(1, ...(report?.topSubjects || []).map((s) => s.count));

  return (
    <div className="space-y-5">
      {/* Header & Date Selector */}
      <div className="liquid-glass-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-[#B80D27] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#111111]">
                Sales & Product Analytics Report
              </h2>
              <p className="text-xs text-neutral-600">
                Computed strictly from actual verified & pending orders in the database.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            disabled={!report}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#B80D27] bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Subject CSV</span>
          </button>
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
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                dateRange === opt.id
                  ? 'btn-gold-primary shadow-sm'
                  : 'bg-neutral-50 text-neutral-700 hover:bg-[#FFF5F6] hover:text-[#B80D27] border border-neutral-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-200 text-xs text-neutral-700">
            <Calendar className="w-3.5 h-3.5 text-[#B80D27]" />
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => onChangeCustomDates(e.target.value, customEndDate)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light] focus:outline-none focus:border-[#B80D27]"
            />
            <span>to</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => onChangeCustomDates(customStartDate, e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-neutral-300 text-[#111111] text-xs [color-scheme:light] focus:outline-none focus:border-[#B80D27]"
            />
          </div>
        )}
      </div>

      {/* Report KPIs */}
      {loading && !report ? (
        <div className="liquid-glass-card rounded-2xl p-10 text-center text-xs text-neutral-500">
          Loading real report metrics...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="liquid-glass-card rounded-2xl p-4">
              <span className="text-[11px] font-bold uppercase text-neutral-500 block">Verified Revenue</span>
              <span className="text-2xl font-black text-[#B80D27] tabular-nums mt-1 block">
                {formatInr(report?.summary.totalRevenue)}
              </span>
            </div>
            <div className="liquid-glass-card rounded-2xl p-4">
              <span className="text-[11px] font-bold uppercase text-neutral-500 block">Total Orders</span>
              <span className="text-2xl font-black text-[#111111] tabular-nums mt-1 block">
                {report?.summary.totalOrders || 0}
              </span>
              <span className="text-[11px] text-neutral-600">
                {report?.summary.verifiedOrders || 0} verified · {report?.summary.pendingOrders || 0} pending
              </span>
            </div>
            <div className="liquid-glass-card rounded-2xl p-4">
              <span className="text-[11px] font-bold uppercase text-neutral-500 block">Avg Order Value</span>
              <span className="text-2xl font-black text-[#111111] tabular-nums mt-1 block">
                {formatInr(report?.summary.averageOrderValue)}
              </span>
            </div>
            <div className="liquid-glass-card rounded-2xl p-4">
              <span className="text-[11px] font-bold uppercase text-neutral-500 block">Rejected / Failed</span>
              <span className="text-2xl font-black text-red-700 tabular-nums mt-1 block">
                {report?.summary.rejectedOrders || 0}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Top Purchased Subjects */}
            <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#111111]">Top Purchased Subjects</h3>
              {(report?.topSubjects || []).length > 0 ? (
                <div className="space-y-3">
                  {report!.topSubjects.map((s) => (
                    <div key={s.productId} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#111111] truncate">
                          <span className="font-mono font-bold text-[#B80D27] mr-1.5">
                            {s.subjectCode}
                          </span>
                          {s.subjectName}
                        </span>
                        <span className="font-bold text-neutral-700 tabular-nums shrink-0">
                          {s.count} sold
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#FFF1F2] border border-[#FECDD3] overflow-hidden">
                        <div
                          style={{ width: `${Math.round((s.count / maxSubj) * 100)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#C8102E] to-[#E11D48]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-500 py-8 text-center">No subject sales recorded yet.</p>
              )}
            </div>

            {/* Package Combination Breakdown */}
            <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#111111]">Package & Bundle Breakdown</h3>
              {(report?.packageBreakdown || []).length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 text-[11px] text-neutral-500 uppercase">
                        <th className="py-2 pr-3">Package Tier</th>
                        <th className="py-2 px-3 text-right">Orders</th>
                        <th className="py-2 pl-3 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {report!.packageBreakdown.map((pkg) => (
                        <tr key={pkg.packageName} className="hover:bg-[#FFF5F6]/70">
                          <td className="py-2.5 pr-3 font-semibold text-[#111111]">{pkg.packageName}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-neutral-700">
                            {pkg.count}
                          </td>
                          <td className="py-2.5 pl-3 text-right font-black text-[#B80D27] tabular-nums">
                            {formatInr(pkg.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-neutral-500 py-8 text-center">No package orders recorded yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// =========================================================================
// 2. SETTINGS VIEW (Semesters, Connected Devices, Audit Logs, Maintenance)
// =========================================================================

interface AdminSettingsViewProps {
  semesters: Semester[];
  devices: DeviceBinding[];
  auditLogs: AdminAuditLog[];
  onRefresh: () => void;
  onSyncAllToFirebase: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({
  semesters,
  devices,
  auditLogs,
  onRefresh,
  onSyncAllToFirebase,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<'security' | 'semesters' | 'devices' | 'audit' | 'system'>('security');

  // Security Center, MFA & Automated Backups State
  const [secOverview, setSecOverview] = useState<Awaited<ReturnType<typeof api.getAdminSecurityOverview>> | null>(null);
  const [secLoading, setSecLoading] = useState(false);
  const [mfaSetupData, setMfaSetupData] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState('');
  const [mfaDisableKey, setMfaDisableKey] = useState('');
  const [showDisableMfaForm, setShowDisableMfaForm] = useState(false);

  const loadSecurityOverview = async () => {
    setSecLoading(true);
    try {
      const data = await api.getAdminSecurityOverview();
      setSecOverview(data);
    } catch {
      // Non-fatal if backend unavailable on static preview
    } finally {
      setSecLoading(false);
    }
  };

  useEffect(() => {
    if (subTab === 'security') {
      loadSecurityOverview();
    }
  }, [subTab]);

  // Add Semester State
  const [addingSem, setAddingSem] = useState(false);
  const [semNumber, setSemNumber] = useState(4);
  const [semTitle, setSemTitle] = useState('');
  const [semDesc, setSemDesc] = useState('');

  // Device Search & Reset State
  const [deviceSearch, setDeviceSearch] = useState('');
  const [resetTarget, setResetTarget] = useState<DeviceBinding | null>(null);
  const [resetReason, setResetReason] = useState('Student verified device replacement request');
  const [deleteDeviceTarget, setDeleteDeviceTarget] = useState<DeviceBinding | null>(null);

  // Audit Search & Clear Data Confirm
  const [auditSearch, setAuditSearch] = useState('');
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredDevices = useMemo(() => {
    const q = deviceSearch.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter(
      (d) =>
        (d.studentName || '').toLowerCase().includes(q) ||
        (d.userEmail || '').toLowerCase().includes(q) ||
        (d.os || '').toLowerCase().includes(q) ||
        (d.browser || '').toLowerCase().includes(q)
    );
  }, [devices, deviceSearch]);

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        (l.action || '').toLowerCase().includes(q) ||
        (l.details || '').toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  const deviceBreakdown = useMemo(() => {
    let mobile = 0;
    let desktop = 0;
    devices.forEach((d) => {
      const s = `${d.os} ${d.deviceDescription}`.toLowerCase();
      if (/android|iphone|ipad|mobile/.test(s)) mobile += 1;
      else desktop += 1;
    });
    return { total: devices.length, mobile, desktop };
  }, [devices]);

  const handleAddSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createSemester({
        semesterNumber: Number(semNumber),
        title: semTitle.trim(),
        academicYear: `Year ${Math.ceil(Number(semNumber) / 2)}`,
        description: semDesc.trim(),
      });
      onNotify(`Semester "${semTitle.trim()}" created.`);
      setAddingSem(false);
      setSemTitle('');
      setSemDesc('');
      onRefresh();
    } catch (err: any) {
      onNotify(err.message || 'Failed to add semester', true);
    }
  };

  const handleToggleSemester = async (sem: Semester) => {
    try {
      await api.updateSemester(sem.id, { published: !sem.published });
      onNotify(`${sem.title} ${sem.published ? 'hidden' : 'published'}.`);
      onRefresh();
    } catch (err: any) {
      onNotify(err.message || 'Failed to toggle semester', true);
    }
  };

  const handleResetDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setIsProcessing(true);
    try {
      await api.resetDevice(resetTarget.userId, resetReason.trim());
      onNotify(`Reset bound device for ${resetTarget.studentName}.`);
      setResetTarget(null);
      onRefresh();
    } catch (err: any) {
      onNotify(err.message || 'Failed to reset device', true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteDevice = async () => {
    if (!deleteDeviceTarget) return;
    setIsProcessing(true);
    try {
      await api.deleteDevice(deleteDeviceTarget.userId);
      onNotify(`Removed device binding for ${deleteDeviceTarget.studentName}.`);
      setDeleteDeviceTarget(null);
      onRefresh();
    } catch (err: any) {
      onNotify(err.message || 'Failed to delete device binding', true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearTestData = async () => {
    setIsProcessing(true);
    try {
      const res = await api.clearTestData();
      onNotify(res.message || 'Test data cleared.');
      setConfirmClearData(false);
      onRefresh();
    } catch (err: any) {
      onNotify(err.message || 'Failed to clear test data', true);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Subtabs */}
      <div className="liquid-glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-[#B80D27] flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#111111]">
              System Settings, Security & Semesters
            </h2>
            <p className="text-xs text-neutral-600">
              Manage academic semesters, 1:1 device security locks, admin audit logs, and Firebase synchronization.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'security', label: 'Security, MFA & Backups', icon: ShieldCheck },
              { id: 'semesters', label: `Semesters (${semesters.length})`, icon: Layers },
              { id: 'devices', label: `Device Bindings (${devices.length})`, icon: Laptop },
              { id: 'audit', label: `Audit Logs (${auditLogs.length})`, icon: History },
              { id: 'system', label: 'Firebase & Maintenance', icon: Database },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  subTab === t.id
                    ? 'btn-gold-primary shadow-sm'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-[#FFF5F6] hover:text-[#B80D27] border border-neutral-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 0. Security Center, MFA (TOTP), Active Sessions & Automated Server Backups */}
      {subTab === 'security' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* MFA (TOTP Authenticator) Card */}
            <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#B80D27]" />
                  <h3 className="text-sm font-bold text-[#111111]">
                    Multi-Factor Authentication (TOTP 2FA)
                  </h3>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                    secOverview?.mfa.enabled
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {secOverview?.mfa.enabled ? 'MFA Active' : 'Not Enabled'}
                </span>
              </div>

              <p className="text-xs text-neutral-600 leading-relaxed">
                Protect Admin Panel access with a 6-digit Google Authenticator or Authy code in addition to your Admin Password.
              </p>

              {!secOverview?.mfa.enabled ? (
                <div className="space-y-3">
                  {!mfaSetupData ? (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={async () => {
                        setIsProcessing(true);
                        try {
                          const setup = await api.setupAdminMfa();
                          setMfaSetupData({ secret: setup.secret, otpauthUrl: setup.otpauthUrl });
                        } catch (e: any) {
                          onNotify(e.message || 'Could not initialize MFA setup', true);
                        } finally {
                          setIsProcessing(false);
                        }
                      }}
                      className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Generate Authenticator Key</span>
                    </button>
                  ) : (
                    <div className="space-y-2.5 p-3 rounded-xl bg-[#FFF5F6] border border-[#FECDD3]">
                      <div className="text-[11px] text-[#111111] font-semibold">
                        1. Add this Setup Key in Google Authenticator / Authy (Time-based):
                      </div>
                      <code className="block px-3 py-2 rounded-lg bg-white border border-neutral-200 font-mono text-xs text-[#B80D27] font-bold break-all select-all">
                        {mfaSetupData.secret}
                      </code>
                      <div className="text-[11px] text-[#111111] font-semibold pt-1">
                        2. Enter the 6-digit code shown in your app to verify &amp; activate:
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={mfaVerifyCode}
                          onChange={(e) => setMfaVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="123456"
                          className="w-32 px-3 py-1.5 rounded-lg bg-white border border-neutral-300 text-[#111111] font-mono text-sm tracking-widest text-center focus:outline-none focus:border-[#B80D27]"
                        />
                        <button
                          type="button"
                          disabled={isProcessing || mfaVerifyCode.length !== 6}
                          onClick={async () => {
                            setIsProcessing(true);
                            try {
                              await api.enableAdminMfa(mfaVerifyCode);
                              setMfaSetupData(null);
                              setMfaVerifyCode('');
                              onNotify('Admin Multi-Factor Authentication (MFA) enabled successfully.');
                              loadSecurityOverview();
                            } catch (e: any) {
                              onNotify(e.message || 'Invalid verification code', true);
                            } finally {
                              setIsProcessing(false);
                            }
                          }}
                          className="btn-gold-primary px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          Verify &amp; Enable
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-emerald-700 font-medium">
                    Active since: {secOverview.mfa.enabledAt ? formatDateTimeIST(secOverview.mfa.enabledAt) : 'Enabled'}
                  </p>
                  {!secOverview.mfa.enforcedByEnv && (
                    !showDisableMfaForm ? (
                      <button
                        type="button"
                        onClick={() => setShowDisableMfaForm(true)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer"
                      >
                        Disable MFA
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="password"
                          value={mfaDisableKey}
                          onChange={(e) => setMfaDisableKey(e.target.value)}
                          placeholder="Confirm Admin Password"
                          className="px-3 py-1.5 rounded-lg bg-white border border-neutral-300 text-[#111111] text-xs focus:outline-none focus:border-[#B80D27]"
                        />
                        <button
                          type="button"
                          disabled={isProcessing || !mfaDisableKey}
                          onClick={async () => {
                            setIsProcessing(true);
                            try {
                              await api.disableAdminMfa(mfaDisableKey);
                              setMfaDisableKey('');
                              setShowDisableMfaForm(false);
                              onNotify('MFA disabled.');
                              loadSecurityOverview();
                            } catch (e: any) {
                              onNotify(e.message || 'Could not disable MFA', true);
                            } finally {
                              setIsProcessing(false);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#C8102E] hover:bg-[#9E0B22] cursor-pointer"
                        >
                          Confirm Disable
                        </button>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Active Admin Sessions & RBAC Card */}
            <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    Active Admin Sessions (RBAC: {secOverview?.role || 'super_admin'})
                  </h3>
                  <p className="text-[11px] text-neutral-600">
                    Signed in-memory Bearer tokens · Blocked IPs: {secOverview?.blockedIpCount || 0}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={async () => {
                    setIsProcessing(true);
                    try {
                      const res = await api.revokeOtherAdminSessions();
                      onNotify(`Revoked ${res.revokedCount} other active session(s).`);
                      loadSecurityOverview();
                    } catch (e: any) {
                      onNotify(e.message || 'Failed revoking sessions', true);
                    } finally {
                      setIsProcessing(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-[#B80D27] bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Revoke Others</span>
                </button>
              </div>

              <div className="divide-y divide-neutral-200 max-h-44 overflow-y-auto text-xs">
                {(secOverview?.activeSessions || []).map((s) => (
                  <div key={s.sessionId} className="py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#111111] truncate">
                        {s.isCurrent ? 'Current Session' : s.sessionId.slice(0, 14)} · IP: {s.ip}
                      </div>
                      <div className="text-[10px] text-neutral-500 truncate">
                        {s.mfaVerified ? 'MFA Verified' : 'Password Verified'} · Last seen {formatDateTimeIST(s.lastSeenAt)}
                      </div>
                    </div>
                    {s.isCurrent && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                        Active
                      </span>
                    )}
                  </div>
                ))}
                {!secLoading && (secOverview?.activeSessions || []).length === 0 && (
                  <p className="py-4 text-center text-neutral-500">Active admin session verified.</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Automated Server Database Backups */}
            <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-[#B80D27]" />
                  <div>
                    <h3 className="text-sm font-bold text-[#111111]">Automated Server Backups</h3>
                    <p className="text-[11px] text-neutral-600">Auto-snapshot every 6h (retains latest 14 copies)</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={async () => {
                    setIsProcessing(true);
                    try {
                      const res = await api.createServerBackup();
                      onNotify(`Backup snapshot created: ${res.snapshot.filename}`);
                      loadSecurityOverview();
                    } catch (e: any) {
                      onNotify(e.message || 'Backup failed', true);
                    } finally {
                      setIsProcessing(false);
                    }
                  }}
                  className="btn-gold-primary px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
                >
                  Create Snapshot Now
                </button>
              </div>

              <div className="divide-y divide-neutral-200 max-h-52 overflow-y-auto text-xs">
                {(secOverview?.backups || []).map((b) => (
                  <div key={b.filename} className="py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] text-[#111111] truncate">{b.filename}</div>
                      <div className="text-[10px] text-neutral-500">
                        {Math.max(1, Math.round(b.sizeBytes / 1024))} KB · {formatDateTimeIST(b.createdAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => api.downloadServerBackup(b.filename).catch((e) => onNotify(e.message, true))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#B80D27] bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] cursor-pointer shrink-0"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
                {!secLoading && (secOverview?.backups || []).length === 0 && (
                  <p className="py-4 text-center text-neutral-500">No backup snapshots yet.</p>
                )}
              </div>
            </div>

            {/* Security Incident Alerts & Suspicious Activity Feed */}
            <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <div>
                    <h3 className="text-sm font-bold text-[#111111]">Security Incident &amp; Threat Monitor</h3>
                    <p className="text-[11px] text-neutral-600">Failed logins, brute-force blocks, rate limits &amp; blocked uploads</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={loadSecurityOverview}
                  className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 cursor-pointer"
                  title="Refresh Security Feed"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${secLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="divide-y divide-neutral-200 max-h-52 overflow-y-auto text-xs">
                {(secOverview?.alerts || []).map((a) => (
                  <div key={a.id} className="py-2 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                          a.severity === 'high'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {a.category}
                      </span>
                      <span className="text-[10px] text-neutral-500">{formatDateTimeIST(a.timestamp)}</span>
                    </div>
                    <p className="text-[#111111] leading-snug">{a.message}</p>
                    <p className="text-[10px] font-mono text-neutral-500">Source IP: {a.ip}</p>
                  </div>
                ))}
                {!secLoading && (secOverview?.alerts || []).length === 0 && (
                  <p className="py-6 text-center text-emerald-700 font-medium text-xs">
                    No suspicious activity or security incidents detected.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Semesters Sub-tab */}
      {subTab === 'semesters' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setAddingSem(!addingSem)}
              className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Semester</span>
            </button>
          </div>

          {addingSem && (
            <form
              onSubmit={handleAddSemester}
              className="liquid-glass-card rounded-2xl border border-[#FECDD3] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Sem Number</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={semNumber}
                  onChange={(e) => setSemNumber(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] focus:outline-none focus:border-[#B80D27]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={semTitle}
                  onChange={(e) => setSemTitle(e.target.value)}
                  placeholder="BCA Semester 4"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#B80D27]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Description</label>
                <input
                  type="text"
                  value={semDesc}
                  onChange={(e) => setSemDesc(e.target.value)}
                  placeholder="Solved Question Banks"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#B80D27]"
                />
              </div>
              <button
                type="submit"
                className="btn-gold-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              >
                Save Semester
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {semesters.map((s) => (
              <div
                key={s.id}
                className="liquid-glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#B80D27]">
                    {s.academicYear} · Sem {s.semesterNumber}
                  </span>
                  <h4 className="text-sm font-bold text-[#111111]">{s.title}</h4>
                  <p className="text-xs text-neutral-600">{s.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSemester(s)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border shrink-0 ${
                    s.published
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                  }`}
                >
                  {s.published ? 'Published' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Connected Devices Sub-tab */}
      {subTab === 'devices' && (
        <div className="space-y-4 w-full min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="liquid-glass-card rounded-2xl p-4">
              <span className="text-[11px] font-bold text-neutral-500 uppercase block">Total Devices</span>
              <span className="text-xl font-black text-[#111111] tabular-nums">{deviceBreakdown.total}</span>
            </div>
            <div className="liquid-glass-card rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-neutral-500 uppercase block">Mobile</span>
                <span className="text-xl font-black text-[#B80D27] tabular-nums">{deviceBreakdown.mobile}</span>
              </div>
              <Smartphone className="w-5 h-5 text-[#B80D27]" />
            </div>
            <div className="liquid-glass-card rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-neutral-500 uppercase block">Desktop</span>
                <span className="text-xl font-black text-[#111111] tabular-nums">{deviceBreakdown.desktop}</span>
              </div>
              <Monitor className="w-5 h-5 text-neutral-600" />
            </div>
          </div>

          <div className="liquid-glass-card rounded-2xl p-4 space-y-3">
            <div className="relative max-w-sm">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={deviceSearch}
                onChange={(e) => setDeviceSearch(e.target.value)}
                placeholder="Filter by student name, email, OS..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#B80D27]"
              />
            </div>

            <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 overflow-hidden bg-white">
              {filteredDevices.map((d) => (
                <div
                  key={d.id}
                  className="p-3 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#FFF5F6]/70 text-xs"
                >
                  <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                    <div className="min-w-0">
                      <div className="font-bold text-[#111111] truncate">{d.studentName}</div>
                      <div className="text-[11px] text-neutral-600 truncate">{d.userEmail}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-neutral-800 truncate">
                        {d.os} · {d.browser}
                      </div>
                      <div className="text-[10px] font-mono text-neutral-500 truncate">IP: {d.lastIp}</div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-start justify-between gap-1 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          d.registrationStatus === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                        }`}
                      >
                        {d.registrationStatus}
                      </span>
                      <span className="text-[11px] text-neutral-500 truncate max-w-full">
                        {formatDateTimeIST(d.lastSeenAt)}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center justify-end gap-1.5 pt-2 md:pt-0 border-t md:border-t-0 border-neutral-200">
                    <button
                      type="button"
                      onClick={() => setResetTarget(d)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#B80D27] bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] cursor-pointer shrink-0"
                    >
                      Reset Lock
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteDeviceTarget(d)}
                      className="p-1.5 rounded-lg text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer shrink-0"
                      title="Delete Device Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredDevices.length === 0 && (
                <div className="py-8 text-center text-xs text-neutral-500">
                  No bound devices found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Audit Logs Sub-tab */}
      {subTab === 'audit' && (
        <div className="liquid-glass-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="relative max-w-sm">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Search action or details..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#B80D27]"
            />
          </div>

          <div className="divide-y divide-neutral-200 max-h-[520px] overflow-y-auto">
            {filteredLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#FFF1F2] text-[#B80D27] border border-[#FECDD3] mr-2">
                    {log.action}
                  </span>
                  <span className="text-[#111111] font-medium">{log.details}</span>
                </div>
                <span className="text-[11px] text-neutral-500 whitespace-nowrap">
                  {formatDateTimeIST(log.timestamp)}
                </span>
              </div>
            ))}
            {filteredLogs.length === 0 && (
              <p className="py-8 text-center text-xs text-neutral-500">No audit logs found.</p>
            )}
          </div>
        </div>
      )}

      {/* 4. System & Firebase Maintenance Sub-tab */}
      {subTab === 'system' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-bold text-[#111111]">Firebase RTDB Synchronization</h3>
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Connected to existing project <code className="font-mono font-bold text-[#B80D27]">bcastudypoint-cdfdf</code>. Every Admin Panel save updates the server database and syncs immediately to Firebase RTDB for all live visitors.
            </p>
            <button
              type="button"
              onClick={onSyncAllToFirebase}
              className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Force Catalog Sync</span>
            </button>
          </div>

          <div className="liquid-glass-card rounded-2xl border border-red-200 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#B80D27]" />
              <h3 className="text-sm font-bold text-[#111111]">Clean Test Orders & Sessions</h3>
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Clears only explicit dummy/test orders (<code className="font-mono text-[#B80D27]">dummy</code>, <code className="font-mono text-[#B80D27]">test_</code>, etc.) without deleting real students, products, banners, packages, or verified orders.
            </p>
            <button
              type="button"
              onClick={() => setConfirmClearData(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Test Data Safely</span>
            </button>
          </div>
        </div>
      )}

      {/* Reset Device Reason Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 border border-neutral-200 shadow-2xl text-left text-[#111111]">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-200">
              <h3 className="text-sm font-bold text-[#111111]">
                Reset Device Lock — {resetTarget.studentName}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1 text-neutral-400 hover:text-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleResetDevice} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Reset Reason</label>
                <input
                  type="text"
                  required
                  value={resetReason}
                  onChange={(e) => setResetReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-neutral-300 text-[#111111] focus:outline-none focus:border-[#B80D27]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="btn-gold-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  {isProcessing ? 'Resetting...' : 'Reset Binding'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteDeviceTarget)}
        title="Remove Device Binding"
        description={`Delete device record for ${deleteDeviceTarget?.studentName}?`}
        confirmLabel="Remove Binding"
        isProcessing={isProcessing}
        onCancel={() => setDeleteDeviceTarget(null)}
        onConfirm={handleDeleteDevice}
      />

      <ConfirmModal
        isOpen={confirmClearData}
        title="Clear Test Orders & Logs"
        description="This removes only synthetic test/dummy orders while keeping real customer orders, products, banners, and packages intact."
        confirmLabel="Clear Test Data"
        isProcessing={isProcessing}
        onCancel={() => setConfirmClearData(false)}
        onConfirm={handleClearTestData}
      />
    </div>
  );
};
