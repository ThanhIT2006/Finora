import React from 'react';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  subtitleTone?: 'neutral' | 'success' | 'danger' | 'warning';
  icon: string;
  iconTone?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning';
  className?: string;
}

const ICON_TONE_MAP: Record<NonNullable<StatCardProps['iconTone']>, string> = {
  primary: 'bg-primary-container text-on-primary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  success: 'bg-success-container text-on-success-container',
  danger: 'bg-danger-container text-on-danger-container',
  warning: 'bg-warning-container text-on-warning-container',
};

const SUBTITLE_TONE_MAP: Record<NonNullable<StatCardProps['subtitleTone']>, string> = {
  neutral: 'text-on-surface-variant',
  success: 'text-success-text',
  danger: 'text-danger-text',
  warning: 'text-on-warning-container',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  subtitleTone = 'neutral',
  icon,
  iconTone = 'primary',
  className,
}) => {
  return (
    <article
      className={cn(
        'bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm h-full flex flex-col justify-between',
        className,
      )}
    >
      <header className="flex items-center justify-between gap-gutter-sm mb-gutter-sm lg:mb-gutter-md">
        <h2 className="font-body text-body-sm lg:text-body-md text-on-surface-variant">{title}</h2>
        <span
          className={cn(
            'w-9 h-9 lg:w-10 lg:h-10 rounded inline-flex items-center justify-center shrink-0',
            ICON_TONE_MAP[iconTone],
          )}
        >
          <span className="material-symbols-outlined text-[18px] lg:text-[20px]">{icon}</span>
        </span>
      </header>
      <div>
        <p className="font-headline text-title-md lg:text-headline-lg text-on-surface tabular-nums mb-gutter-xs">
          {value}
        </p>
        {subtitle && (
          <p className={cn('font-body text-body-sm tabular-nums', SUBTITLE_TONE_MAP[subtitleTone])}>
            {subtitle}
          </p>
        )}
      </div>
    </article>
  );
};
