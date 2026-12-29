import React from 'react';
import { useToast, type ToastVariant } from '../../contexts/ToastContext';

const VARIANT_STYLES: Record<ToastVariant, { container: string; icon: string }> = {
  success: { container: 'bg-primary text-on-primary', icon: 'check_circle' },
  error: { container: 'bg-danger-text text-on-primary', icon: 'error' },
  warning: { container: 'bg-warning-container text-on-warning-container border border-warning', icon: 'warning' },
  info: { container: 'bg-secondary-container text-on-secondary-container border border-secondary', icon: 'info' },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.variant];
        return (
          <div
            key={toast.id}
            role="status"
            className={`${style.container} px-gutter-md py-3 rounded-lg shadow-lg flex items-center justify-between gap-2 pointer-events-auto`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[20px] shrink-0">{style.icon}</span>
              <span className="text-label-lg leading-snug">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Đóng thông báo"
              className="p-0.5 rounded opacity-80 hover:opacity-100 shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
