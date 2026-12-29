import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Button } from '../components/common/Button';
import { InputField } from '../components/common/InputField';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { settingsService } from '../services/settingsService';
import { sandboxStore } from '../services/sandboxStore';
import { validateEmail, validatePassword, validateRequiredText } from '../utils/validation';
import defaultAvatar from '../assets/images/avatar_minh_anh.jpg';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const { user, preferences, dataMode, switchDataMode, updateLocalSession, logout } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name ?? 'Nguyễn Minh Anh');
  const [email, setEmail] = useState(user?.email ?? 'minhanh.nguyen@gmail.com');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.avatarUrl);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [alertAt80, setAlertAt80] = useState(preferences.budgetAlertThreshold === 80);
  const [autoAiSuggest, setAutoAiSuggest] = useState(preferences.autoAiCategorySuggestion);

  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleAvatarChange = (file: File | undefined) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showToast('Chỉ hỗ trợ ảnh định dạng JPG hoặc PNG.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ảnh đại diện vượt quá kích thước 2MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOpenSaveConfirm = () => {
    const nameErr = validateRequiredText(name, 'Họ và tên', 2);
    const emailErr = validateEmail(email);
    let newPwdErr: string | null = null;
    let confirmPwdErr: string | null = null;
    let curPwdErr: string | null = null;

    if (currentPassword || newPassword || confirmNewPassword) {
      if (!currentPassword) curPwdErr = 'Vui lòng nhập mật khẩu hiện tại.';
      newPwdErr = validatePassword(newPassword, 8);
      if (confirmNewPassword !== newPassword) {
        confirmPwdErr = 'Xác nhận mật khẩu mới chưa khớp.';
      }
    }

    setErrors({
      name: nameErr,
      email: emailErr,
      currentPassword: curPwdErr,
      newPassword: newPwdErr,
      confirmNewPassword: confirmPwdErr,
    });

    if (nameErr || emailErr || curPwdErr || newPwdErr || confirmPwdErr) return;
    setSaveConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setIsSaving(true);
    try {
      const profileSession = await settingsService.updateProfile({
        name: name.trim(),
        email: email.trim(),
        avatarUrl,
      });

      if (newPassword) {
        await settingsService.changePassword({
          currentPassword,
          newPassword,
        });
      }

      const prefSession = await settingsService.updatePreferences({
        budgetAlertThreshold: alertAt80 ? 80 : 90,
        autoAiCategorySuggestion: autoAiSuggest,
      });

      updateLocalSession(profileSession.user, prefSession.preferences);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSaveConfirmOpen(false);
      showToast('Đã lưu thay đổi cài đặt tài khoản!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu thay đổi.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppLayout
      title="Cài đặt tài khoản"
      backTo="/"
      backLabel="Quay lại tổng quan"
      hideMobileBottomNav
    >
      <div className="max-w-4xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Profile Section */}
        <section className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-on-surface pb-gutter-sm border-b border-outline">
            Thông tin cá nhân
          </h2>
          <div className="flex flex-wrap items-center gap-gutter-md lg:gap-gutter-lg">
            <img
              src={avatarUrl || defaultAvatar}
              alt={`Ảnh đại diện ${name}`}
              className="w-16 h-16 rounded-full object-cover border border-outline"
            />
            <div className="flex flex-col gap-1">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(e) => handleAvatarChange(e.target.files?.[0])}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => avatarInputRef.current?.click()}
              >
                Thay đổi ảnh đại diện
              </Button>
              <span className="font-body text-body-sm text-on-surface-variant">
                Định dạng JPG hoặc PNG, tối đa 2MB.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
            <InputField
              label="Họ và tên"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: null }));
              }}
              error={errors.name}
            />
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: null }));
              }}
              error={errors.email}
            />
          </div>
        </section>

        {/* Security Section */}
        <section className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-on-surface pb-gutter-sm border-b border-outline">
            Bảo mật
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <InputField
              label="Mật khẩu hiện tại"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              error={errors.currentPassword}
              enablePasswordToggle
            />
            <InputField
              label="Mật khẩu mới"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Tối thiểu 8 ký tự"
              error={errors.newPassword}
              enablePasswordToggle
            />
            <InputField
              label="Xác nhận mật khẩu mới"
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              error={errors.confirmNewPassword}
              enablePasswordToggle
            />
          </div>
        </section>

        {/* Preferences Section */}
        <section className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-on-surface pb-gutter-sm border-b border-outline">
            Tùy chọn
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Đơn vị tiền tệ mặc định
              </span>
              <select
                value="VND"
                disabled
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface"
              >
                <option value="VND">VND (Đồng Việt Nam)</option>
              </select>
            </label>
            <InputField label="Định dạng ngày tháng" value="DD/MM/YYYY" disabled />
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={alertAt80}
                onChange={(e) => setAlertAt80(e.target.checked)}
                className="rounded border-outline-variant text-primary focus:ring-secondary"
              />
              <span className="font-body text-body-md text-on-surface">
                Cảnh báo khi chi tiêu danh mục đạt 80% ngân sách
              </span>
            </label>
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={autoAiSuggest}
                onChange={(e) => setAutoAiSuggest(e.target.checked)}
                className="rounded border-outline-variant text-primary focus:ring-secondary"
              />
              <span className="font-body text-body-md text-on-surface">
                Tự động đề xuất danh mục bằng AI khi nhập giao dịch mới
              </span>
            </label>
          </div>
        </section>

        {/* Data Source / Integration Mode */}
        <section className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-md text-on-surface">Nguồn dữ liệu API</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Hiện tại:{' '}
              <strong>
                {dataMode === 'api'
                  ? `Backend API (${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'})`
                  : 'Sandbox ngoại tuyến (Local Storage)'}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {dataMode === 'sandbox' && (
              <Button
                variant="secondary"
                size="sm"
                icon="restart_alt"
                onClick={() => {
                  sandboxStore.resetDemoData();
                  showToast('Đã khôi phục dữ liệu mẫu Sandbox.');
                }}
              >
                Khôi phục dữ liệu mẫu
              </Button>
            )}
            <Button
              variant="ai"
              size="sm"
              icon={dataMode === 'api' ? 'science' : 'cloud'}
              onClick={() => {
                const next = dataMode === 'api' ? 'sandbox' : 'api';
                switchDataMode(next);
                showToast(
                  next === 'api'
                    ? 'Đã chuyển sang chế độ Backend API.'
                    : 'Đã chuyển sang chế độ Sandbox ngoại tuyến.',
                  'info',
                );
              }}
            >
              {dataMode === 'api' ? 'Chuyển sang Sandbox' : 'Chuyển sang Backend API'}
            </Button>
          </div>
        </section>

        {/* Footer Actions */}
        <footer className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-gutter-sm">
          <Button
            variant="destructive"
            icon="logout"
            onClick={() => setLogoutConfirmOpen(true)}
          >
            Đăng xuất
          </Button>
          <Button size="lg" onClick={handleOpenSaveConfirm}>
            Lưu thay đổi
          </Button>
        </footer>
      </div>

      {/* Save Confirmation Dialog */}
      <ConfirmDialog
        isOpen={saveConfirmOpen}
        onClose={() => setSaveConfirmOpen(false)}
        onConfirm={handleConfirmSave}
        title="Xác nhận lưu thay đổi?"
        description="Thông tin tài khoản và tùy chọn bảo mật của bạn sẽ được cập nhật ngay lập tức."
        confirmLabel="Xác nhận lưu"
        tone="primary"
        icon="save"
        isLoading={isSaving}
      />

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={async () => {
          await logout();
          setLogoutConfirmOpen(false);
          showToast('Đã đăng xuất khỏi Finora.', 'info');
          navigate('/login');
        }}
        title="Đăng xuất khỏi Finora?"
        description="Bạn sẽ cần đăng nhập lại để tiếp tục quản lý dữ liệu tài chính cá nhân."
        confirmLabel="Đăng xuất"
        tone="danger"
        icon="logout"
      />
    </AppLayout>
  );
};
