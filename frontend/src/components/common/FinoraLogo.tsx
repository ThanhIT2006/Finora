import React from 'react';

interface FinoraLogoProps {
  size?: 'sm' | 'md';
  showSubtitle?: boolean;
}

export const FinoraLogo: React.FC<FinoraLogoProps> = ({
  size = 'sm',
  showSubtitle = false,
}) => {
  const boxClass = size === 'md' ? 'w-10 h-10' : 'w-9 h-9';
  const iconSize = size === 'md' ? 24 : 20;

  return (
    <div className="flex items-center gap-gutter-sm">
      <div
        className={`${boxClass} rounded-md bg-primary flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <rect x="2.5" y="5" width="19" height="14" rx="3" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M16 12H21.5" stroke="#16A085" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M6.5 14V11M10 14V9M13.5 14V10.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div>
        <span
          className={`font-title ${
            size === 'md' ? 'text-title-lg' : 'text-title-lg'
          } text-primary block leading-tight`}
        >
          Finora
        </span>
        {showSubtitle && (
          <span className="font-body text-body-sm text-on-surface-variant block">
            Quản lý tài chính cá nhân
          </span>
        )}
      </div>
    </div>
  );
};
