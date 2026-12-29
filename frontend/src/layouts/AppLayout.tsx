import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

interface AppLayoutProps {
  title: string;
  backTo?: string;
  backLabel?: string;
  showSearch?: boolean;
  showMonthSelector?: boolean;
  extraActions?: React.ReactNode;
  hideMobileBottomNav?: boolean;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  title,
  backTo,
  backLabel,
  showSearch = false,
  showMonthSelector = false,
  extraActions,
  hideMobileBottomNav = false,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleConfirmLogout = async () => {
    await logout();
    setLogoutModalOpen(false);
    showToast('Đã đăng xuất khỏi Finora.', 'info');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background text-on-background font-body flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen">
        <Sidebar onRequestLogout={() => setLogoutModalOpen(true)} />
      </div>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
        >
          <div
            className="fixed inset-0 bg-on-surface/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 h-full">
            <Sidebar
              onNavigate={() => setDrawerOpen(false)}
              onRequestLogout={() => {
                setDrawerOpen(false);
                setLogoutModalOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${hideMobileBottomNav ? 'pb-6 lg:pb-0' : 'pb-20 lg:pb-0'}`}>
        <Header
          title={title}
          backTo={backTo}
          backLabel={backLabel}
          showSearch={showSearch}
          showMonthSelector={showMonthSelector}
          extraActions={extraActions}
          onOpenMobileDrawer={() => setDrawerOpen(true)}
        />
        <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-md lg:gap-gutter-lg min-w-0">
          {children}
        </main>
      </div>

      {!hideMobileBottomNav && <MobileNav />}

      <ConfirmDialog
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Đăng xuất khỏi Finora?"
        description="Bạn sẽ cần đăng nhập lại để tiếp tục quản lý dữ liệu tài chính cá nhân."
        confirmLabel="Đăng xuất"
        tone="danger"
        icon="logout"
      />
    </div>
  );
};
