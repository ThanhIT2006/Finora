import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { InputField } from '../components/common/InputField';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { ApiError } from '../services/apiClient';
import { validateEmail, validatePassword } from '../utils/validation';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, enterSandboxDemo, dataMode, switchDataMode } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isNetworkError, setIsNetworkError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password, 6);
    setErrors({ email: emailErr, password: pwdErr });
    setServerError(null);
    setIsNetworkError(false);

    if (emailErr || pwdErr) return;

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password, rememberMe });
      showToast('Đăng nhập thành công!');
      navigate('/');
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        setIsNetworkError(err.isNetworkError);
      } else if (err instanceof Error) {
        setServerError(err.message);
      } else {
        setServerError('Đăng nhập thất bại. Vui lòng thử lại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartSandbox = () => {
    enterSandboxDemo(email.trim() || 'minhanh.nguyen@gmail.com');
    showToast('Đã vào chế độ Sandbox ngoại tuyến để trải nghiệm giao diện.', 'info');
    navigate('/');
  };

  return (
    <AuthLayout
      title="Chào mừng bạn quay trở lại"
      subtitle="Đăng nhập để theo dõi thu chi, kiểm soát ngân sách và xem phân tích tài chính từ AI."
      footerText="© 2026 Finora. Bảo mật dữ liệu cá nhân theo chuẩn tài chính."
      rightPanelVariant="login"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md lg:gap-gutter-lg" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-md border border-danger bg-danger-container/50 p-3 flex flex-col gap-2"
          >
            <div className="flex items-start gap-2 text-body-sm text-on-danger-container">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                {isNetworkError ? 'cloud_off' : 'error'}
              </span>
              <span>{serverError}</span>
            </div>
            {isNetworkError && (
              <Button
                variant="ai"
                size="sm"
                icon="science"
                onClick={handleStartSandbox}
                className="self-start"
              >
                Dùng thử Sandbox ngoại tuyến
              </Button>
            )}
          </div>
        )}

        <InputField
          label="Email"
          icon="mail"
          type="email"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
          }}
          placeholder="demo@finora.local"
          error={errors.email}
          autoComplete="email"
          required
        />

        <InputField
          label="Mật khẩu"
          icon="lock"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
          }}
          placeholder="Nhập mật khẩu"
          error={errors.password}
          autoComplete="current-password"
          enablePasswordToggle
          required
        />

        <div className="flex items-center justify-between gap-gutter-sm">
          <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-outline-variant text-primary focus:ring-secondary"
            />
            <span className="font-body text-body-sm text-on-surface">Ghi nhớ đăng nhập</span>
          </label>
          <button
            type="button"
            onClick={() => {
              setForgotEmail(email);
              setForgotModalOpen(true);
            }}
            className="font-label text-label-md text-on-secondary-container hover:underline"
          >
            Quên mật khẩu?
          </button>
        </div>

        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full py-3">
          Đăng nhập
        </Button>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-outline">
          <span className="text-body-sm text-on-surface-variant">
            Chế độ kết nối:{' '}
            <strong className="text-on-surface">
              {dataMode === 'api' ? 'Backend API' : 'Sandbox ngoại tuyến'}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => {
              if (dataMode === 'api') {
                handleStartSandbox();
              } else {
                switchDataMode('api');
                showToast('Đã chuyển sang chế độ Backend API.', 'info');
              }
            }}
            className="text-label-md text-secondary hover:underline"
          >
            {dataMode === 'api' ? 'Mở Sandbox' : 'Dùng Backend API'}
          </button>
        </div>
      </form>

      <p className="mt-gutter-lg lg:mt-gutter-xl text-center">
        <span className="font-body text-body-md text-on-surface-variant">Chưa có tài khoản? </span>
        <Link to="/register" className="font-label text-label-lg text-primary hover:underline">
          Đăng ký ngay
        </Link>
      </p>

      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Khôi phục mật khẩu"
        subtitle="Nhập email đã đăng ký để nhận hướng dẫn đặt lại mật khẩu."
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const err = validateEmail(forgotEmail);
            if (err) {
              showToast(err, 'error');
              return;
            }
            setForgotModalOpen(false);
            showToast(
              'Chức năng gửi email đặt lại mật khẩu cần API Backend (/auth/forgot-password).',
              'info',
            );
          }}
          className="flex flex-col gap-gutter-md"
        >
          <InputField
            label="Email tài khoản"
            icon="mail"
            type="email"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder="demo@finora.local"
          />
          <div className="flex justify-end gap-gutter-sm">
            <Button variant="secondary" onClick={() => setForgotModalOpen(false)}>
              Đóng
            </Button>
            <Button type="submit">Gửi yêu cầu</Button>
          </div>
        </form>
      </Modal>
    </AuthLayout>
  );
};
