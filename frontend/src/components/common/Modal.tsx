import React, { useEffect } from 'react';
import { cn } from '../../utils/cn';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  borderTone?: 'default' | 'warning' | 'danger';
  headerIcon?: React.ReactNode;
  children: React.ReactNode;
  zIndexClass?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  borderTone = 'default',
  headerIcon,
  children,
  zIndexClass = 'z-40',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const borderClass =
    borderTone === 'danger'
      ? 'border-danger'
      : borderTone === 'warning'
        ? 'border-warning'
        : 'border-outline';

  return (
    <div
      className={cn(
        'fixed inset-0 bg-on-surface/40 flex items-center justify-center p-gutter-md',
        zIndexClass,
      )}
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          'bg-surface border rounded-lg w-full p-gutter-lg shadow-lg max-h-[90vh] overflow-y-auto',
          borderClass,
          maxWidthClass,
        )}
      >
        <header className="flex items-start justify-between gap-gutter-sm pb-gutter-sm border-b border-outline mb-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            {headerIcon}
            <div>
              <h2 className="font-title text-title-md text-on-surface">{title}</h2>
              {subtitle && (
                <p className="font-body text-body-sm text-on-surface-variant">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </header>
        {children}
      </div>
    </div>
  );
};
