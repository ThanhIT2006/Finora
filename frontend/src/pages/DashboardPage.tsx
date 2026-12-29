import React from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { StatCard } from '../components/common/Card';
import { GroupedBarChart, ExpenseDonutChart } from '../components/common/Charts';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { reportService } from '../services/reportService';
import { transactionService } from '../services/transactionService';
import { budgetService } from '../services/budgetService';
import { aiService } from '../services/aiService';
import {
  formatCurrencySigned,
  formatCurrencyVND,
  formatDateDMY,
  parseMonthKey,
} from '../utils/format';

export const DashboardPage: React.FC = () => {
  const { user, selectedMonthKey, switchDataMode } = useAuth();
  const { showToast } = useToast();
  const { month, year } = parseMonthKey(selectedMonthKey);
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const prevLabel = `${String(prevMonth).padStart(2, '0')}/${prevYear}`;

  const { data, isLoading, error, isNetworkError, refetch } = useAsyncData(async () => {
    const [report, recentTx, budgets, aiSummary] = await Promise.all([
      reportService.getMonthlyReport(month, year),
      transactionService.list({ month, year, page: 1, pageSize: 4 }),
      budgetService.list(month, year),
      aiService.generateMonthlySummary(month, year).catch(() => null),
    ]);
    return { report, recentTx, budgets, aiSummary };
  }, [month, year]);

  const handleSwitchSandbox = () => {
    switchDataMode('sandbox');
    showToast('Đã chuyển sang chế độ Sandbox ngoại tuyến.', 'info');
    void refetch();
  };

  return (
    <AppLayout title="Tổng quan tài chính" showSearch showMonthSelector>
      {/* Greeting & Quick Actions */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-title text-title-md text-on-surface">
            Xin chào, {user?.name || 'Nguyễn Minh Anh'}
          </p>
          <p className="font-body text-body-sm lg:text-body-md text-on-surface-variant">
            Tình hình thu chi và ngân sách cá nhân của bạn trong tháng {selectedMonthKey}.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Link
            to="/transactions/ocr"
            className="inline-flex items-center gap-gutter-sm px-3 lg:px-gutter-md py-gutter-sm rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px] text-on-secondary-container">
              document_scanner
            </span>
            <span className="font-label text-label-md lg:text-label-lg">Đọc hóa đơn AI</span>
          </Link>
          <Link
            to="/transactions/new"
            className="inline-flex items-center gap-gutter-sm px-3 lg:px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-on-secondary-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-md lg:text-label-lg">Thêm giao dịch</span>
          </Link>
        </div>
      </section>

      {isLoading ? (
        <LoadingState message="Đang tổng hợp dữ liệu tài chính..." />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => void refetch()}
          isNetworkError={isNetworkError}
          onSwitchToSandbox={handleSwitchSandbox}
        />
      ) : !data ? null : (
        <>
          {/* 4 Stat Cards */}
          <section className="grid grid-cols-2 xl:grid-cols-4 gap-gutter-sm lg:gap-gutter-lg items-stretch">
            <StatCard
              title="Tổng thu nhập"
              value={formatCurrencyVND(data.report.totalIncome)}
              subtitle={
                data.report.incomeChangePercent !== null
                  ? `${data.report.incomeChangePercent >= 0 ? '+' : ''}${data.report.incomeChangePercent.toLocaleString('vi-VN')}% so với tháng ${prevLabel}`
                  : `Chưa có dữ liệu tháng ${prevLabel}`
              }
              subtitleTone={
                data.report.incomeChangePercent !== null && data.report.incomeChangePercent >= 0
                  ? 'success'
                  : 'neutral'
              }
              icon="trending_up"
              iconTone="success"
            />
            <StatCard
              title="Tổng chi tiêu"
              value={formatCurrencyVND(data.report.totalExpense)}
              subtitle={
                data.report.expenseChangePercent !== null
                  ? `${data.report.expenseChangePercent >= 0 ? '+' : ''}${data.report.expenseChangePercent.toLocaleString('vi-VN')}% so với tháng ${prevLabel}`
                  : `Chưa có dữ liệu tháng ${prevLabel}`
              }
              subtitleTone={
                data.report.expenseChangePercent !== null && data.report.expenseChangePercent > 0
                  ? 'danger'
                  : 'success'
              }
              icon="trending_down"
              iconTone="danger"
            />
            <StatCard
              title="Số dư chênh lệch"
              value={formatCurrencyVND(data.report.balance)}
              subtitle={
                data.report.totalIncome > 0
                  ? `Tiết kiệm được ${data.report.savingsRate}% thu nhập`
                  : 'Chưa có thu nhập trong kỳ'
              }
              icon="savings"
              iconTone="primary"
            />
            <StatCard
              title="Ngân sách còn lại"
              value={formatCurrencyVND(data.report.totalBudgetRemaining)}
              subtitle={
                data.report.totalBudgetLimit > 0
                  ? `Đã dùng ${data.report.budgetUsagePercent.toLocaleString('vi-VN')}% trên ${formatCurrencyVND(data.report.totalBudgetLimit)}`
                  : 'Chưa thiết lập ngân sách'
              }
              subtitleTone={
                data.report.totalBudgetRemaining < 0 ? 'danger' : 'neutral'
              }
              icon="account_balance_wallet"
              iconTone="secondary"
            />
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-8 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between">
              <header className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-md lg:mb-gutter-lg">
                <div>
                  <h2 className="font-title text-title-md text-on-surface">
                    Thu nhập và chi tiêu theo thời gian
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Đơn vị: triệu đồng (6 tháng gần nhất)
                  </p>
                </div>
                <div className="flex items-center gap-gutter-md">
                  <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                    <span className="w-3 h-3 rounded-sm bg-primary inline-block" />
                    Thu nhập
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                    <span className="w-3 h-3 rounded-sm bg-secondary inline-block" />
                    Chi tiêu
                  </span>
                </div>
              </header>

              <GroupedBarChart
                ariaLabel="Biểu đồ thu nhập và chi tiêu 6 tháng"
                items={data.report.sixMonthTrend.map((m, idx, arr) => ({
                  label: m.monthLabel,
                  income: m.income,
                  expense: m.expense,
                  highlight: idx === arr.length - 1,
                }))}
              />
            </article>

            <article className="lg:col-span-4 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between">
              <header className="mb-gutter-md">
                <h2 className="font-title text-title-md text-on-surface">Cơ cấu chi tiêu</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Theo danh mục tháng {selectedMonthKey}
                </p>
              </header>

              {data.report.categoryBreakdown.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-variant py-8 text-center">
                  Chưa có khoản chi tiêu nào trong tháng {selectedMonthKey}.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-center my-gutter-sm">
                    <ExpenseDonutChart
                      totalExpense={data.report.totalExpense}
                      segments={data.report.categoryBreakdown.slice(0, 4).map((c) => ({
                        label: c.categoryName,
                        amount: c.currentAmount,
                        sharePercent: c.sharePercent,
                        color: c.color,
                      }))}
                    />
                  </div>
                  <ul className="flex flex-col gap-gutter-sm mt-gutter-sm">
                    {data.report.categoryBreakdown.slice(0, 4).map((cat) => (
                      <li key={cat.categoryId} className="flex items-center justify-between text-body-sm">
                        <span className="inline-flex items-center gap-2 text-on-surface">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block"
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.categoryName}
                        </span>
                        <span className="font-semibold text-on-surface tabular-nums">
                          {cat.sharePercent.toLocaleString('vi-VN')}% ({formatCurrencyVND(cat.currentAmount)})
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </article>
          </section>

          {/* Bottom Row: Recent Transactions, Budget Status, AI Assistant */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-6 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col">
              <header className="flex items-center justify-between mb-gutter-md">
                <h2 className="font-title text-title-md text-on-surface">Giao dịch gần đây</h2>
                <Link to="/transactions" className="font-label text-label-md text-primary hover:underline">
                  Xem tất cả
                </Link>
              </header>

              {data.recentTx.items.length === 0 ? (
                <EmptyState
                  icon="receipt_long"
                  title="Chưa có giao dịch"
                  description={`Không có giao dịch nào trong tháng ${selectedMonthKey}.`}
                  action={
                    <Link
                      to="/transactions/new"
                      className="px-gutter-md py-2 rounded bg-primary text-on-primary text-label-md"
                    >
                      Thêm giao dịch đầu tiên
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-y divide-outline">
                  {data.recentTx.items.map((tx) => (
                    <li key={tx.id} className="py-3 flex items-center justify-between gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span
                          className={`w-9 h-9 rounded inline-flex items-center justify-center shrink-0 ${
                            tx.type === 'thu'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {tx.categoryIcon || (tx.type === 'thu' ? 'payments' : 'receipt_long')}
                          </span>
                        </span>
                        <div className="min-w-0">
                          <p className="font-body text-body-md text-on-surface font-medium truncate">
                            {tx.description}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {tx.categoryName} • {formatDateDMY(tx.transactionDate)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-label text-label-lg tabular-nums shrink-0 ${
                          tx.type === 'thu' ? 'text-success-text' : 'text-danger-text'
                        }`}
                      >
                        {formatCurrencySigned(tx.amount, tx.type)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="lg:col-span-3 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between">
              <div>
                <header className="flex items-center justify-between gap-2 mb-gutter-md">
                  <h2 className="font-title text-title-md text-on-surface">Tình trạng ngân sách</h2>
                  <Link
                    to="/budgets"
                    className="font-label text-label-md text-primary hover:underline shrink-0 whitespace-nowrap"
                  >
                    Chi tiết
                  </Link>
                </header>

                {data.budgets.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Chưa thiết lập ngân sách cho tháng {selectedMonthKey}.
                  </p>
                ) : (
                  <div className="flex flex-col gap-gutter-md">
                    {data.budgets.slice(0, 3).map((b) => {
                      const pctClamped = Math.min(100, Math.max(0, b.usagePercent));
                      const barColor =
                        b.status === 'exceeded'
                          ? 'bg-danger'
                          : b.status === 'warning'
                            ? 'bg-warning'
                            : 'bg-success';
                      const pctText =
                        b.status === 'exceeded'
                          ? 'text-danger-text'
                          : b.status === 'warning'
                            ? 'text-on-warning-container'
                            : 'text-success-text';

                      return (
                        <div key={b.id}>
                          <div className="flex items-center justify-between text-body-sm mb-1">
                            <span className="text-on-surface font-medium">{b.categoryName}</span>
                            <span className={`font-semibold tabular-nums ${pctText}`}>
                              {b.usagePercent}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${pctClamped}%` }}
                            />
                          </div>
                          <p
                            className={`text-body-sm mt-1 tabular-nums ${
                              b.status === 'exceeded' ? 'text-danger-text' : 'text-on-surface-variant'
                            }`}
                          >
                            {b.status === 'exceeded'
                              ? `Vượt ${formatCurrencyVND(Math.abs(b.remainingAmount))} so với hạn mức`
                              : `${formatCurrencyVND(b.spentAmount)} / ${formatCurrencyVND(b.limitAmount)}`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>

            <article className="lg:col-span-3 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between">
              <div>
                <header className="flex items-center gap-gutter-sm mb-gutter-md">
                  <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                  </span>
                  <div>
                    <h2 className="font-title text-title-md text-on-surface">Trợ lý tài chính AI</h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Tóm tắt tháng {selectedMonthKey}
                    </p>
                  </div>
                </header>
                <p className="font-body text-body-md text-on-surface mb-gutter-md">
                  {data.aiSummary?.hasData
                    ? data.aiSummary.sections.overview
                    : `Chưa có đủ dữ liệu giao dịch trong tháng ${selectedMonthKey} để tạo nhận xét chi tiêu.`}
                </p>
              </div>
              <footer className="pt-gutter-sm">
                <Link
                  to="/reports/ai-summary"
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary-container text-on-primary-container hover:bg-secondary-container transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Xem phân tích</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              </footer>
            </article>
          </section>
        </>
      )}
    </AppLayout>
  );
};
