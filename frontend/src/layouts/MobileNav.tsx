import React from 'react';
import { NavLink } from 'react-router-dom';
import { MOBILE_BOTTOM_NAV_ITEMS } from './navItems';
import { cn } from '../utils/cn';

export const MobileNav: React.FC = () => {
  return (
    <nav
      aria-label="Điều hướng di động"
      className="lg:hidden fixed bottom-0 inset-x-0 h-16 bg-surface border-t border-outline grid grid-cols-4 z-20"
    >
      {MOBILE_BOTTOM_NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center gap-0.5 transition-colors duration-state-change',
              isActive ? 'text-primary font-semibold' : 'text-on-surface-variant',
            )
          }
        >
          <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
          <span className="text-label-md">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
