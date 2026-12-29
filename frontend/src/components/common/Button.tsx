import React from 'react';
import { cn } from '../../utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ai' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary hover:bg-on-secondary-container active:scale-[0.98] focus-visible:ring-secondary',
  secondary:
    'bg-surface border border-outline-variant text-on-surface hover:bg-surface-container active:bg-surface-container-high focus-visible:ring-secondary',
  destructive:
    'bg-danger-container text-on-danger-container hover:bg-danger hover:text-on-primary focus-visible:ring-danger',
  ai:
    'bg-secondary-container text-on-secondary-container hover:bg-primary-container focus-visible:ring-secondary',
  ghost:
    'bg-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface focus-visible:ring-secondary',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-label-md',
  md: 'px-gutter-md py-gutter-sm text-label-lg',
  lg: 'px-gutter-lg py-2.5 text-label-lg',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  isLoading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-gutter-sm rounded font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {isLoading ? (
        <span className="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">
          progress_activity
        </span>
      ) : icon ? (
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </button>
  );
};
