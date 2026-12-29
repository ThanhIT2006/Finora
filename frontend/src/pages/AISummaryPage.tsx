import React from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Button } from '../components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { aiService } from '../services/aiService';
import { formatCurrencyVND, parseMonthKey } from '../utils/format';

export const AISummaryPage: React.FC = () => {
  const { selectedMonthKey, switchDataMode } = useAuth();
  const { showToast } = useToast();
  const { month, year } = parseMonthKey(selectedMonthKey);

  const { data: summary, isLoading, error, isNetworkError, refetch } = useAsyncData(
    () => aiService.generateMonthlySummary(month, year),
    [month, year],
  );

  const handleRegenerate = async () => {
    await refetch();
    showToast('Đã cập nhật bản tóm tắt tài chính bằng AI.');
  };

  return (
    <AppLayout
      title="Phân tích tài chính bằng AI"
      backTo="/reports"
      backLabel="Quay lại báo cáo tháng"
      showMonthSelector
      hideMobileBottomNav
      extraActions={
        <Button
          size="sm"
          icon="refresh"
          onClick={() => void handleRegenerate()}
          isLoading={isLoading}
        >
          <span className="hidden sm:inline">Tạo lại phân tích</span>
          <span className="sm:hidden">Tạo lại</span>
        </Button>
      }
    >
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
        {isLoading ? (
          <LoadingState message={`AI đang tổng hợp và diễn giải dữ liệu tháng ${selectedMonthKey}...`} />
        ) : error ? (
          <ErrorState
            title="Dịch vụ AI tạm thời gián đoạn"
            message={`${error} Bạn vẫn có thể xem số liệu chi tiết tại trang Báo cáo tháng.`}
            onRetry={() => void refetch()}
            isNetworkError={isNetworkError}
            onSwitchToSandbox={() => {
              switchDataMode('sandbox');
              void refetch();
            }}
          />
        ) : !summary || !summary.hasData ? (
          <EmptyState
            icon="analytics"
            title="Chưa có dữ liệu giao dịch trong tháng này"
            description="Trợ lý tài chính AI chỉ phân tích dựa trên số liệu thực tế. Hãy thêm ít nhất một giao dịch thu hoặc chi để tạo báo cáo."
            action={
              <Link
                to="/transactions/new"
                className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary text-label-lg"
              >
                Thêm giao dịch đầu tiên
              </Link>
            }
          />
        ) : (
          <>
            {/* 6 Summary Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm lg:gap-gutter-md">
              <article className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm">
                <p className="text-label-md text-on-surface-variant mb-1">Tháng phân tích</p>
                <p className="text-title-md font-bold text-on-surface tabular-nums">
                  {selectedMonthKey}
                </p>
              </article>
              <article className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm">
                <p className="text-label-md text-on-surface-variant mb-1">Tổng thu</p>
                <p className="text-title-md font-bold text-success-text tabular-nums">
                  {formatCurrencyVND(summary.totalIncome)}
                </p>
              </article>
              <article className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm">
                <p className="text-label-md text-on-surface-variant mb-1">Tổng chi</p>
                <p className="text-title-md font-bold text-danger-text tabular-nums">
                  {formatCurrencyVND(summary.totalExpense)}
                </p>
              </article>
              <article className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm">
                <p className="text-label-md text-on-surface-variant mb-1">Chi lớn nhất</p>
                <p className="text-title-md font-bold text-on-surface">
                  {summary.topExpenseCategory
                    ? `${summary.topExpenseCategory.name} (${summary.topExpenseCategory.sharePercent}%)`
                    : 'Chưa có'}
                </p>
              </article>
              <article className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm">
                <p className="text-label-md text-on-surface-variant mb-1">So tháng trước</p>
                <p
                  className={`text-title-md font-bold tabular-nums ${
                    summary.expenseChangePercent !== null && summary.expenseChangePercent > 0
                      ? 'text-danger-text'
                      : 'text-success-text'
                  }`}
                >
                  {summary.expenseChangePercent !== null
                    ? `Chi ${summary.expenseChangePercent >= 0 ? '+' : ''}${summary.expenseChangePercent.toLocaleString(
                        'vi-VN',
                      )}%`
                    : 'Chưa có dữ liệu'}
                </p>
              </article>
              <article className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm">
                <p className="text-label-md text-on-surface-variant mb-1">Ngân sách</p>
                <p
                  className={`text-title-md font-bold ${
                    summary.exceededBudgetCount > 0
                      ? 'text-danger-text'
                      : summary.warningBudgetCount > 0
                        ? 'text-on-warning-container'
                        : 'text-success-text'
                  }`}
                >
                  {summary.exceededBudgetCount > 0
                    ? `${summary.exceededBudgetCount} mục vượt mức`
                    : summary.warningBudgetCount > 0
                      ? `${summary.warningBudgetCount} mục gần ngưỡng`
                      : 'Trong tầm kiểm soát'}
                </p>
              </article>
            </div>

            {/* 5-Section Natural Language Analysis */}
            <article className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
              <header className="flex items-center gap-gutter-sm pb-gutter-md border-b border-outline">
                <span className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
                </span>
                <div>
                  <h2 className="font-title text-title-lg text-on-surface">
                    Tóm tắt tài chính tháng {selectedMonthKey}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Diễn giải hoàn toàn dựa trên {summary.transactionCount} giao dịch thực tế được
                    ghi nhận trong hệ thống.
                  </p>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                <section className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-primary">
                    1. Tổng quan tình hình tài chính
                  </h3>
                  <p className="font-body text-body-md text-on-surface">
                    {summary.sections.overview}
                  </p>
                </section>

                <section className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-primary">
                    2. Danh mục chi tiêu nổi bật
                  </h3>
                  <p className="font-body text-body-md text-on-surface">
                    {summary.sections.topCategories}
                  </p>
                </section>

                <section className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-primary">
                    3. So sánh với tháng trước
                  </h3>
                  <p className="font-body text-body-md text-on-surface">
                    {summary.sections.monthComparison}
                  </p>
                </section>

                <section className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-primary">
                    4. Tình trạng ngân sách
                  </h3>
                  <p className="font-body text-body-md text-on-surface">
                    {summary.sections.budgetStatus}
                  </p>
                </section>
              </div>

              <section className="rounded-lg bg-primary-container/60 border border-outline p-gutter-md">
                <h3 className="font-title text-title-md text-on-primary-container mb-gutter-xs">
                  5. Nhận xét và gợi ý quản lý chi tiêu
                </h3>
                <ul className="list-disc pl-5 flex flex-col gap-1 text-body-md text-on-surface">
                  {summary.sections.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </section>
            </article>
          </>
        )}
      </div>
    </AppLayout>
  );
};
