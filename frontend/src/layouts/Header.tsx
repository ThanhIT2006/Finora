import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AVAILABLE_MONTHS } from './navItems';
import defaultAvatar from '../assets/images/avatar_minh_anh.jpg';

interface HeaderProps {
  title: string;
  backTo?: string;
  backLabel?: string;
  showSearch?: boolean;
  showMonthSelector?: boolean;
  extraActions?: React.ReactNode;
  onOpenMobileDrawer: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  backTo,
  backLabel = 'Quay lại',
  showSearch = false,
  showMonthSelector = false,
  extraActions,
  onOpenMobileDrawer,
}) => {
  const { user, selectedMonthKey, setSelectedMonthKey, dataMode } = useAuth();
  const navigate = useNavigate();
  const [quickSearch, setQuickSearch] = React.useState('');

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/transactions?search=${encodeURIComponent(q)}` : '/transactions');
  };

  return (
    <header className="sticky top-0 z-20 h-14 lg:h-[72px] bg-surface border-b border-outline px-gutter-md lg:px-gutter-xl flex items-center justify-between gap-gutter-sm lg:gap-gutter-md">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          aria-label="Mở menu điều hướng"
          className="lg:hidden w-10 h-10 -ml-2 rounded inline-flex items-center justify-center text-on-surface hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        {backTo && (
          <Link
            to={backTo}
            aria-label={backLabel}
            className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </Link>
        )}

        <h1 className="font-headline text-title-md lg:text-headline-md text-on-surface truncate">
          {title}
        </h1>

        {dataMode === 'sandbox' && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm">
            <span className="material-symbols-outlined text-[14px]">science</span>
            Sandbox
          </span>
        )}
      </div>

      <div className="flex items-center gap-gutter-sm lg:gap-gutter-md shrink-0">
        {showSearch && (
          <form onSubmit={handleQuickSearchSubmit} className="hidden md:flex relative items-center">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 pointer-events-none">
              search
            </span>
            <input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Tìm nhanh giao dịch..."
              className="w-56 rounded border border-outline-variant bg-surface-container-low pl-9 pr-3 py-1.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none"
            />
          </form>
        )}

        {showMonthSelector && (
          <select
            aria-label="Chọn tháng"
            value={selectedMonthKey}
            onChange={(e) => setSelectedMonthKey(e.target.value)}
            className="rounded border border-outline-variant bg-surface px-2.5 lg:px-3 py-1.5 text-body-sm font-medium text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none tabular-nums"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
        )}

        {extraActions}

        <Link
          to="/settings"
          className="flex items-center gap-gutter-sm lg:pl-gutter-sm lg:border-l lg:border-outline"
        >
          <img
            src={user?.avatarUrl || defaultAvatar}
            alt={user?.name || 'Nguyễn Minh Anh'}
            className="w-8 h-8 rounded-full object-cover border border-outline"
          />
          <span className="hidden xl:inline font-label text-label-md text-on-surface">
            {user?.name || 'Nguyễn Minh Anh'}
          </span>
        </Link>
      </div>
    </header>
  );
};
