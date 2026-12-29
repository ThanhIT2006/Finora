import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { InputField } from '../components/common/InputField';
import { Button } from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { ApiError } from '../services/apiClient';
import { validateEmail, validatePassword, validateRequiredText } from '../utils/validation';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, switchDataMode } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [errors, setErrors] = useState<{
    name?: string | null;
    email?: string | null;
    password?: string | null;
    confirmPassword?: string | null;
    terms?: string | null;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isNetworkError, setIsNetworkError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateRequiredText(name, 'Họ và tên', 2);
    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password, 8);
    const confirmErr =
      confirmPassword !== password ? 'Mật khẩu xác nhận chưa khớp.' : null;
    const termsErr = !agreedTerms
      ? 'Bạn cần đồng ý với Điều khoản sử dụng và Chính sách bảo mật.'
      : null;

    setErrors({
      name: nameErr,
      email: emailErr,
      password: pwdErr,
      confirmPassword: confirmErr,
      terms: termsErr,
    });
    setServerError(null);
    setIsNetworkError(false);

    if (nameErr || emailErr || pwdErr || confirmErr || termsErr) return;

    setIsSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      showToast('Tạo tài khoản Finora thành công!');
      navigate('/');
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        setIsNetworkError(err.isNetworkError);
      } else if (err instanceof Error) {
        setServerError(err.message);
      } else {
        setServerError('Không thể tạo tài khoản. Vui lòng thử lại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Tạo tài khoản Finora"
      subtitle="Bắt đầu theo dõi chi tiêu minh bạch và lập ngân sách cá nhân chỉ trong vài phút."
      footerText="© 2026 Finora. Đơn vị tiền tệ mặc định: VND."
      rightPanelVariant="register"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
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
                onClick={async () => {
                  switchDataMode('sandbox');
                  await register({
                    name: name.trim() || 'Nguyễn Minh Anh',
                    email: email.trim() || 'minhanh.nguyen@gmail.com',
                    password,
                  });
                  showToast('Đã tạo tài khoản trong Sandbox ngoại tuyến.', 'info');
                  navigate('/');
                }}
                className="self-start"
              >
                Đăng ký trên Sandbox ngoại tuyến
              </Button>
            )}
          </div>
        )}

        <InputField
          label="Họ và tên"
          icon="person"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((p) => ({ ...p, name: null }));
          }}
          placeholder="Nguyễn Minh Anh"
          error={errors.name}
          required
        />

        <InputField
          label="Email"
          icon="mail"
          type="email"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((p) => ({ ...p, email: null }));
          }}
          placeholder="minhanh.nguyen@gmail.com"
          error={errors.email}
          required
        />

        <InputField
          label="Mật khẩu"
          icon="lock"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((p) => ({ ...p, password: null }));
          }}
          placeholder="Tối thiểu 8 ký tự"
          error={errors.password}
          autoComplete="new-password"
          enablePasswordToggle
          required
        />

        <InputField
          label="Xác nhận mật khẩu"
          icon="verified_user"
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: null }));
          }}
          placeholder="Nhập lại mật khẩu"
          error={errors.confirmPassword}
          autoComplete="new-password"
          enablePasswordToggle
          required
        />

        <div className="flex flex-col gap-1 mt-gutter-xs">
          <label className="inline-flex items-start gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => {
                setAgreedTerms(e.target.checked);
                if (errors.terms) setErrors((p) => ({ ...p, terms: null }));
              }}
              className="mt-0.5 rounded border-outline-variant text-primary focus:ring-secondary"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              Tôi đồng ý với{' '}
              <span className="text-primary font-semibold">Điều khoản sử dụng</span> và{' '}
              <span className="text-primary font-semibold">Chính sách bảo mật</span> của Finora.
            </span>
          </label>
          {errors.terms && (
            <span role="alert" className="font-body text-body-sm text-danger-text">
              {errors.terms}
            </span>
          )}
        </div>

        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full py-3 mt-gutter-xs">
          Tạo tài khoản
        </Button>
      </form>

      <p className="mt-gutter-lg text-center">
        <span className="font-body text-body-md text-on-surface-variant">Đã có tài khoản? </span>
        <Link to="/login" className="font-label text-label-lg text-primary hover:underline">
          Quay lại đăng nhập
        </Link>
      </p>
    </AuthLayout>
  );
};
