import React from 'react';
import { FinoraLogo } from '../components/common/FinoraLogo';
import authIllustration from '../assets/images/auth_finance_illustration.jpg';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  footerText: string;
  rightPanelVariant: 'login' | 'register';
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  footerText,
  rightPanelVariant,
  children,
}) => {
  return (
    <main className="min-h-screen bg-background text-on-background font-body grid grid-cols-1 lg:grid-cols-12">
      {/* Left Form Column */}
      <section className="lg:col-span-5 bg-surface flex flex-col justify-between p-gutter-md sm:p-gutter-xl border-r border-outline">
        <header className="pt-gutter-sm lg:pt-0">
          <FinoraLogo size="md" showSubtitle />
        </header>

        <div className="w-full max-w-md mx-auto py-gutter-lg lg:py-gutter-xl">
          <div className="bg-surface lg:bg-transparent border border-outline lg:border-0 rounded-lg p-gutter-lg lg:p-0 shadow-sm lg:shadow-none">
            <div className="mb-gutter-lg lg:mb-gutter-xl">
              <h1 className="font-display text-headline-lg lg:text-display-md text-on-surface mb-gutter-xs lg:mb-gutter-sm">
                {title}
              </h1>
              <p className="font-body text-body-sm lg:text-body-md text-on-surface-variant">
                {subtitle}
              </p>
            </div>
            {children}
          </div>
        </div>

        <footer className="text-center lg:text-left pb-gutter-xs lg:pb-0">
          <span className="font-body text-body-sm text-on-surface-variant">{footerText}</span>
        </footer>
      </section>

      {/* Right Illustration Column (Desktop) */}
      <section className="hidden lg:flex lg:col-span-7 bg-background flex-col items-center justify-center p-gutter-xl">
        <div className="max-w-xl w-full flex flex-col items-center text-center gap-gutter-lg">
          <div className="w-full rounded-xl bg-surface border border-outline p-gutter-lg shadow-sm">
            <img
              src={authIllustration}
              alt="Minh họa quản lý tài chính cá nhân Finora"
              className="w-full h-80 object-cover rounded-lg"
            />
          </div>

          {rightPanelVariant === 'login' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md w-full text-left">
              <article className="bg-surface border border-outline rounded-md p-gutter-md">
                <span className="material-symbols-outlined text-[20px] text-on-secondary-container mb-gutter-xs">
                  auto_awesome
                </span>
                <h2 className="font-label text-label-lg text-on-surface mb-gutter-xs">Phân loại AI</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Gợi ý danh mục thu chi thông minh theo mô tả.
                </p>
              </article>
              <article className="bg-surface border border-outline rounded-md p-gutter-md">
                <span className="material-symbols-outlined text-[20px] text-on-secondary-container mb-gutter-xs">
                  document_scanner
                </span>
                <h2 className="font-label text-label-lg text-on-surface mb-gutter-xs">
                  Đọc hóa đơn OCR
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Trích xuất nhanh tên cửa hàng và số tiền từ ảnh.
                </p>
              </article>
              <article className="bg-surface border border-outline rounded-md p-gutter-md">
                <span className="material-symbols-outlined text-[20px] text-on-secondary-container mb-gutter-xs">
                  insights
                </span>
                <h2 className="font-label text-label-lg text-on-surface mb-gutter-xs">Tóm tắt tháng</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Báo cáo trực quan và cảnh báo vượt ngân sách.
                </p>
              </article>
            </div>
          ) : (
            <div className="bg-surface border border-outline rounded-lg p-gutter-lg w-full text-left flex items-center justify-between gap-gutter-md">
              <div>
                <p className="font-title text-title-md text-on-surface mb-gutter-xs">
                  Kiểm soát tài chính chủ động mỗi tháng
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Không yêu cầu liên kết tài khoản ngân hàng. Dữ liệu riêng tư hoàn toàn thuộc về bạn.
                </p>
              </div>
              <span className="w-11 h-11 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">shield_lock</span>
              </span>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
