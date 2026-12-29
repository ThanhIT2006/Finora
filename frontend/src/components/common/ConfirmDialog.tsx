import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  warningNote?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'warning' | 'danger';
  icon?: string;
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  warningNote,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  tone = 'primary',
  icon = 'help',
  isLoading = false,
}) => {
  const iconToneClass =
    tone === 'danger'
      ? 'bg-danger-container text-on-danger-container'
      : tone === 'warning'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-primary-container text-on-primary-container';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidthClass="max-w-md"
      borderTone={tone === 'danger' ? 'danger' : tone === 'warning' ? 'warning' : 'default'}
      zIndexClass="z-50"
      headerIcon={
        <span className={`w-9 h-9 rounded inline-flex items-center justify-center shrink-0 ${iconToneClass}`}>
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </span>
      }
    >
      {warningNote && (
        <div className="rounded bg-warning-container/50 border border-warning/40 p-3 mb-gutter-md text-body-sm text-on-surface">
          {warningNote}
        </div>
      )}
      <p className="font-body text-body-md text-on-surface-variant mb-gutter-lg">{description}</p>
      <div className="flex items-center justify-end gap-gutter-sm">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          {cancelLabel}
        </Button>
        <Button
          variant={tone === 'danger' ? 'destructive' : 'primary'}
          className={tone === 'danger' ? 'bg-danger text-on-primary hover:bg-danger-text' : ''}
          onClick={() => void onConfirm()}
          isLoading={isLoading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};
