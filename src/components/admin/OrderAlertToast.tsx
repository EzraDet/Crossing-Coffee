import React from 'react';
import { ArrowRight, BellRing, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface IncomingOrderToast {
  toastId: string;
  orderId: string;
  customerName: string;
  phoneNumber: string;
  totalAmount: number;
  itemSummary?: string;
  isTest?: boolean;
}

interface OrderAlertToastStackProps {
  toasts: IncomingOrderToast[];
  onViewOrders: (toastId: string) => void;
  onDismiss: (toastId: string) => void;
}

export const OrderAlertToastStack: React.FC<OrderAlertToastStackProps> = ({
  toasts,
  onViewOrders,
  onDismiss,
}) => {
  const { t } = useLanguage();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[60] flex flex-col gap-3 w-[min(360px,calc(100vw-2rem))] pointer-events-none"
      aria-live="assertive"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div
          key={toast.toastId}
          className="pointer-events-auto rounded-xl border border-red-200 bg-white shadow-xl shadow-black/10 overflow-hidden"
        >
          <div className="h-1 w-full bg-[#DC2626]" />
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-full bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
                  <BellRing className="w-4 h-4 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#DC2626] font-khmer leading-snug">
                    🔔 បានទទួលការកុម្មង់ថ្មី!
                  </p>
                  <p className="text-[11px] font-semibold text-[#525252]">
                    {toast.isTest
                      ? t.alertTestToastLabel
                      : t.alertNewOrderReceived}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.toastId)}
                aria-label="Dismiss notification"
                className="p-1 rounded-md text-[#737373] hover:bg-[#F5F5F5] hover:text-[#171717] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#F2F2F2] flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="font-bold text-[#171717] truncate">
                  {toast.customerName}
                </p>
                <p className="text-[11px] text-[#737373] truncate tabular-nums">
                  {toast.phoneNumber}
                  {toast.itemSummary ? ` · ${toast.itemSummary}` : ''}
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#DC2626] tabular-nums shrink-0">
                ${Number(toast.totalAmount || 0).toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onViewOrders(toast.toastId)}
              className="mt-3 w-full h-8 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{t.alertViewOrdersBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
