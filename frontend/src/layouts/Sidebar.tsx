import React from 'react';
import { NavLink } from 'react-router-dom';
import { FinoraLogo } from '../components/common/FinoraLogo';
import { useAuth } from '../contexts/AuthContext';
import { SIDEBAR_NAV_ITEMS } from './navItems';
import defaultAvatar from '../assets/images/avatar_minh_anh.jpg';
import { cn } from '../utils/cn';

interface SidebarProps {
  onRequestLogout: () => void;
  onNavigate?: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onRequestLogout,
  onNavigate,
  className,
}) => {
  const { user } = useAuth();

  return (
    <aside
      className={cn(
        'w-[250px] shrink-0 bg-surface border-r border-outline flex flex-col justify-between min-h-screen',
        className,
      )}
    >
      <div>
        <div className="h-[72px] px-gutter-lg flex items-center gap-gutter-sm border-b border-outline">
          <NavLink to="/" onClick={onNavigate} className="focus:outline-none">
            <FinoraLogo />
          </NavLink>
        </div>

        <nav aria-label="Điều hướng chính" className="p-gutter-md flex flex-col gap-gutter-xs">
          {SIDEBAR_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded transition-colors duration-state-change',
                  isActive
                    ? 'bg-primary-container text-on-primary-container font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
                )
              }
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="font-label text-label-lg">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-gutter-md border-t border-outline flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs">
          <img
            src={user?.avatarUrl || defaultAvatar}
            alt={`Ảnh đại diện ${user?.name ?? 'Finora'}`}
            className="w-9 h-9 rounded-full object-cover border border-outline shrink-0"
          />
          <div className="min-w-0">
            <p className="font-label text-label-md text-on-surface truncate">
              {user?.name || 'Nguyễn Minh Anh'}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant truncate">
              {user?.email || 'minhanh.nguyen@gmail.com'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRequestLogout}
          className="w-full flex items-center gap-gutter-sm px-gutter-md py-2 rounded text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span className="font-label text-label-md">Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
};
