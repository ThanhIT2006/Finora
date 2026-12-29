import React, { useId, useState } from 'react';
import { cn } from '../../utils/cn';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: string;
  hint?: string;
  error?: string | null;
  suffix?: string;
  enablePasswordToggle?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  icon,
  hint,
  error,
  suffix,
  enablePasswordToggle = false,
  type = 'text',
  className,
  id,
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const effectiveType = isPassword && enablePasswordToggle && showPassword ? 'text' : type;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={inputId} className="font-label text-label-md text-on-surface">
        {label}
      </label>
      <div className="relative flex items-center">
        {icon && (
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
          >
            {icon}
          </span>
        )}
        <input
          id={inputId}
          type={effectiveType}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            'w-full rounded border bg-surface py-gutter-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-1',
            icon ? 'pl-10' : 'px-gutter-md',
            isPassword && enablePasswordToggle ? 'pr-11' : suffix ? 'pr-12' : 'pr-gutter-md',
            error
              ? 'border-danger focus:border-danger focus:ring-danger'
              : 'border-outline-variant focus:border-secondary focus:ring-secondary',
            rest.disabled && 'bg-surface-container-low text-on-surface-variant cursor-not-allowed',
            className,
          )}
          {...rest}
        />
        {suffix && !(isPassword && enablePasswordToggle) && (
          <span className="absolute right-3 text-body-sm font-semibold text-on-surface-variant pointer-events-none">
            {suffix}
          </span>
        )}
        {isPassword && enablePasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute right-2 p-1.5 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}
      </div>
      {error ? (
        <span id={`${inputId}-error`} role="alert" className="font-body text-body-sm text-danger-text">
          {error}
        </span>
      ) : hint ? (
        <span id={`${inputId}-hint`} className="font-body text-body-sm text-on-surface-variant">
          {hint}
        </span>
      ) : null}
    </div>
  );
};
