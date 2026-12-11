import React from 'react';
import { ShieldAlert, Laptop, Mail, HelpCircle } from 'lucide-react';
import { BRAND } from '../constants/brand';

interface DeviceLockedModalProps {
  isOpen: boolean;
  onClose: () => void;
  registeredDevice: any;
  supportInfo: any;
}

export const DeviceLockedModal: React.FC<DeviceLockedModalProps> = ({
  isOpen,
  onClose,
  registeredDevice,
  supportInfo,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full border border-red-100 shadow-[0_24px_60px_rgba(17,17,17,0.22)] p-6 sm:p-7 text-center relative">
        <div className="w-16 h-16 rounded-full bg-[#FFF1F2] border-2 border-[#FECDD3] flex items-center justify-center mx-auto text-[#B80D27] mb-4 shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-extrabold text-[#111111] tracking-tight">
          Account Bound to Another Device
        </h2>

        <p className="mt-2 text-xs text-neutral-600 leading-relaxed text-balance">
          Under {BRAND.name} security policy (<strong className="text-[#111111]">1 Student Account = 1 Registered Device</strong>), your purchased question banks are locked to your primary registered device to prevent unauthorized distribution.
        </p>

        {/* Registered Device Details */}
        <div className="mt-5 p-4 bg-neutral-50 border border-neutral-200 rounded-xl text-left text-xs space-y-2">
          <div className="flex items-center gap-2 text-[#B80D27] font-bold mb-1 pb-1.5 border-b border-neutral-200">
            <Laptop className="w-4 h-4 text-[#B80D27]" />
            <span>Currently Registered Device</span>
          </div>

          <div className="flex justify-between">
            <span className="text-neutral-500">Device / OS:</span>
            <span className="font-semibold text-[#111111]">
              {registeredDevice?.os || 'Registered Computer'}
            </span>
          </div>

          {registeredDevice?.registeredAt && (
            <div className="flex justify-between">
              <span className="text-neutral-500">First Activated:</span>
              <span className="font-mono font-semibold text-neutral-700">
                {new Date(registeredDevice.registeredAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
          )}

          {registeredDevice?.lastSeenAt && (
            <div className="flex justify-between">
              <span className="text-neutral-500">Last Seen:</span>
              <span className="font-mono font-semibold text-neutral-700">
                {new Date(registeredDevice.lastSeenAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          )}
        </div>

        {/* Support & Admin Reset Instructions */}
        <div className="mt-4 p-3.5 bg-[#FFF5F6] border border-red-200 rounded-xl text-left text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-[#9E0B22]">
            <HelpCircle className="w-4 h-4 text-[#B80D27]" />
            <span>Changed your phone or computer?</span>
          </div>
          <p className="text-[11px] text-neutral-700 leading-relaxed">
            Students cannot independently transfer accounts between devices. Please contact the administrator with your registered email to request an authorized device reset.
          </p>
          <div className="pt-1 flex items-center gap-1.5 text-[#B80D27] font-mono font-bold text-[11px]">
            <Mail className="w-3.5 h-3.5 text-[#B80D27]" />
            <span>{supportInfo?.adminEmail || 'admin@bcastudypoint.com'}</span>
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-[#C8102E] to-[#9E0B22] hover:from-[#B80D27] hover:to-[#8B091D] rounded-xl transition-all shadow-sm cursor-pointer"
          >
            I Understand &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
