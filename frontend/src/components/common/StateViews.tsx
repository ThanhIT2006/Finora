import React from 'react';
import { Button } from './Button';

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Đang tải dữ liệu...',
}) => (
  <div className="bg-surface border border-outline rounded-lg p-section flex flex-col items-center justify-center text-center gap-gutter-md shadow-sm">
    <span className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container inline-flex items-center justify-center animate-spin">
      <span className="material-symbols-outlined text-[24px]">progress_activity</span>
    </span>
    <p className="font-body text-body-md text-on-surface-variant">{message}</p>
  </div>
);

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'inbox',
  title,
  description,
  action,
}) => (
  <div className="bg-surface border border-outline rounded-lg p-section text-center flex flex-col items-center gap-gutter-md shadow-sm">
    <span className="w-14 h-14 rounded-full bg-surface-container text-on-surface-variant inline-flex items-center justify-center">
      <span className="material-symbols-outlined text-[28px]">{icon}</span>
    </span>
    <div className="max-w-md">
      <h2 className="font-title text-title-lg text-on-surface mb-1">{title}</h2>
      <p className="font-body text-body-md text-on-surface-variant">{description}</p>
    </div>
    {action}
  </div>
);

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  isNetworkError?: boolean;
  onSwitchToSandbox?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Không thể tải dữ liệu',
  message,
  onRetry,
  isNetworkError = false,
  onSwitchToSandbox,
}) => (
  <div className="bg-surface border border-danger rounded-lg p-gutter-xl flex flex-col gap-gutter-md shadow-sm">
    <div className="flex items-start gap-gutter-sm">
      <span className="w-10 h-10 rounded bg-danger-container text-on-danger-container inline-flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-[22px]">
          {isNetworkError ? 'cloud_off' : 'error'}
        </span>
      </span>
      <div>
        <h2 className="font-title text-title-md text-on-danger-container mb-1">{title}</h2>
        <p className="font-body text-body-md text-on-surface">{message}</p>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-gutter-sm">
      {onRetry && (
        <Button variant="primary" icon="refresh" onClick={onRetry}>
          Thử lại
        </Button>
      )}
      {isNetworkError && onSwitchToSandbox && (
        <Button variant="ai" icon="science" onClick={onSwitchToSandbox}>
          Chuyển sang Sandbox ngoại tuyến
        </Button>
      )}
    </div>
  </div>
);
