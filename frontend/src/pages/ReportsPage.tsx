import React from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { ExpenseDonutChart, GroupedBarChart } from '../components/common/Charts';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { useAuth } from '../contexts/AuthContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { reportService } from '../services/reportService';
import { formatCurrencyVND, parseMonthKey } from '../utils/format';

export const ReportsPage: React.FC = () => {
  const { selectedMonthKey, switchDataMode } = useAuth();
  const { month, year } = parseMonthKey(selectedMonthKey);
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const prevLabel = `${String(prevMonth).padStart(2, '0')}/${prevYear}`;

  const { data: report, isLoading, error, isNetworkError, refetch } = useAsyncData(
    () => reportService.getMonthlyReport(month, year),
    [month, year],
  );

  return (
    <AppLayout
      title="Báo cáo tài chính"
      showMonthSelector
      extraActions={
        <Link
          to="/reports/ai-summary"
          className="hidden sm:inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded bg-primary text-on-primary hover:bg-on-secondary-container text-label-lg transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
          <span>Phân tích bằng AI</span>
        </Link>
      }
    >
      {/* Mobile AI CTA */}
      <Link
        to="/reports/ai-summary"
        className="sm:hidden w-full py-3 rounded bg-primary text-on-primary font-semibold text-label-lg inline-flex items-center justify-center gap-2 shadow-sm"
      >
        <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
        <span>Phân tích bằng AI</span>
      </Link>

      {isLoading ? (
        <LoadingState message={`Đang tổng hợp báo cáo tháng ${selectedMonthKey}...`} />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => void refetch()}
          isNetworkError={isNetworkError}
          onSwitchToSandbox={() => {
            switchDataMode('sandbox');
            void refetch();
          }}
        />
      ) : !report || report.transactionCount === 0 ? (
        <EmptyState
          icon="bar_chart"
          title={`Chưa có dữ liệu trong tháng ${selectedMonthKey}`}
          description="Chưa có giao dịch thu chi nào được ghi nhận trong kỳ báo cáo này."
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
          {/* 3 Summary & Comparison Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm lg:gap-gutter-lg">
            <article className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm">
              <p className="font-body text-body-sm text-on-surface-variant mb-1">
                Tổng thu nhập tháng {selectedMonthKey}
              </p>
              <p className="font-headline text-title-lg lg:text-headline-lg text-on-surface tabular-nums mb-2">
                {formatCurrencyVND(report.totalIncome)}
              </p>
              <div className="flex items-center gap-1.5 text-body-sm text-success-text tabular-nums">
                <span className="material-symbols-outlined text-[16px]">trending_up</span>
                <span>
                  {report.incomeChangePercent !== null
                    ? `${report.totalIncome - report.prevMonthIncome >= 0 ? 'Tăng +' : 'Giảm '}${formatCurrencyVND(
                        report.totalIncome - report.prevMonthIncome,
                      )} (${report.incomeChangePercent >= 0 ? '+' : ''}${report.incomeChangePercent.toLocaleString(
                        'vi-VN',
                      )}%) so với tháng ${prevLabel}`
                    : `Chưa có dữ liệu tháng ${prevLabel}`}
                </span>
              </div>
            </article>

            <article className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm">
              <p className="font-body text-body-sm text-on-surface-variant mb-1">
                Tổng chi tiêu tháng {selectedMonthKey}
              </p>
              <p className="font-headline text-title-lg lg:text-headline-lg text-on-surface tabular-nums mb-2">
                {formatCurrencyVND(report.totalExpense)}
              </p>
              <div
                className={`flex items-center gap-1.5 text-body-sm tabular-nums ${
                  report.totalExpense > report.prevMonthExpense
                    ? 'text-danger-text'
                    : 'text-success-text'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {report.totalExpense >= report.prevMonthExpense ? 'trending_up' : 'trending_down'}
                </span>
                <span>
                  {report.expenseChangePercent !== null
                    ? `${report.totalExpense - report.prevMonthExpense >= 0 ? 'Tăng +' : 'Giảm '}${formatCurrencyVND(
                        report.totalExpense - report.prevMonthExpense,
                      )} (${report.expenseChangePercent >= 0 ? '+' : ''}${report.expenseChangePercent.toLocaleString(
                        'vi-VN',
                      )}%) so với tháng ${prevLabel}`
                    : `Chưa có dữ liệu tháng ${prevLabel}`}
                </span>
              </div>
            </article>

            <article className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm">
              <p className="font-body text-body-sm text-on-surface-variant mb-1">
                Chênh lệch thu chi
              </p>
              <p
                className={`font-headline text-title-lg lg:text-headline-lg tabular-nums mb-2 ${
                  report.balance >= 0 ? 'text-success-text' : 'text-danger-text'
                }`}
              >
                {report.balance >= 0 ? '+' : ''}
                {formatCurrencyVND(report.balance)}
              </p>
              <div className="flex items-center gap-1.5 text-body-sm text-on-surface-variant tabular-nums">
                <span className="material-symbols-outlined text-[16px]">savings</span>
                <span>
                  {report.balanceDiff >= 0 ? 'Tăng +' : 'Giảm '}
                  {formatCurrencyVND(Math.abs(report.balanceDiff))} so với tháng {prevLabel}
                </span>
              </div>
            </article>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-7 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm">
              <header className="flex flex-wrap items-center justify-between gap-2 mb-gutter-md">
                <div>
                  <h2 className="font-title text-title-md text-on-surface">
                    Thu và chi theo tuần (Tháng {selectedMonthKey})
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">Đơn vị: triệu đồng</p>
                </div>
                <div className="flex items-center gap-gutter-md text-body-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-primary inline-block" />
                    Thu nhập
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-secondary inline-block" />
                    Chi tiêu
                  </span>
                </div>
              </header>
              <GroupedBarChart
                ariaLabel={`Biểu đồ thu chi theo tuần tháng ${selectedMonthKey}`}
                items={report.weeklyBreakdown.map((w) => ({
                  label: w.weekLabel,
                  income: w.income,
                  expense: w.expense,
                }))}
              />
            </article>

            <article className="lg:col-span-5 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between">
              <header className="mb-gutter-md">
                <h2 className="font-title text-title-md text-on-surface">
                  Cơ cấu chi tiêu theo danh mục
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Tổng chi: {formatCurrencyVND(report.totalExpense)}
                </p>
              </header>
              <div className="flex flex-col sm:flex-row items-center gap-gutter-lg">
                <ExpenseDonutChart
                  totalExpense={report.totalExpense}
                  size={156}
                  segments={report.categoryBreakdown.map((c) => ({
                    label: c.categoryName,
                    amount: c.currentAmount,
                    sharePercent: c.sharePercent,
                    color: c.color,
                  }))}
                />
                <ul className="flex-1 w-full flex flex-col gap-2 text-body-sm">
                  {report.categoryBreakdown.map((cat) => (
                    <li key={cat.categoryId} className="flex justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.categoryName}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {cat.sharePercent.toLocaleString('vi-VN')}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </section>

          {/* Category Comparison Table */}
          <section className="bg-surface border border-outline rounded-lg overflow-hidden shadow-sm">
            <header className="px-gutter-md lg:px-gutter-lg py-gutter-md border-b border-outline">
              <h2 className="font-title text-title-md text-on-surface">
                Chi tiết chi tiêu theo danh mục
              </h2>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline">
                  <tr>
                    <th className="px-gutter-md lg:px-gutter-lg py-3 text-label-md text-on-surface-variant">
                      Danh mục
                    </th>
                    <th className="px-gutter-md lg:px-gutter-lg py-3 text-right text-label-md text-on-surface-variant whitespace-nowrap">
                      Tháng {prevLabel}
                    </th>
                    <th className="px-gutter-md lg:px-gutter-lg py-3 text-right text-label-md text-on-surface-variant whitespace-nowrap">
                      Tháng {selectedMonthKey}
                    </th>
                    <th className="px-gutter-md lg:px-gutter-lg py-3 text-right text-label-md text-on-surface-variant">
                      Biến động
                    </th>
                    <th className="px-gutter-md lg:px-gutter-lg py-3 text-right text-label-md text-on-surface-variant">
                      Tỷ trọng
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline text-body-md tabular-nums">
                  {report.categoryBreakdown.map((cat) => (
                    <tr key={cat.categoryId}>
                      <td className="px-gutter-md lg:px-gutter-lg py-3 font-medium text-on-surface">
                        {cat.categoryName}
                      </td>
                      <td className="px-gutter-md lg:px-gutter-lg py-3 text-right text-on-surface-variant">
                        {formatCurrencyVND(cat.prevAmount)}
                      </td>
                      <td className="px-gutter-md lg:px-gutter-lg py-3 text-right font-semibold text-on-surface">
                        {formatCurrencyVND(cat.currentAmount)}
                      </td>
                      <td
                        className={`px-gutter-md lg:px-gutter-lg py-3 text-right ${
                          cat.changeAmount > 0 ? 'text-danger-text' : 'text-success-text'
                        }`}
                      >
                        {cat.changeAmount > 0 ? '+' : ''}
                        {formatCurrencyVND(cat.changeAmount)}
                        {cat.changePercent !== null
                          ? ` (${cat.changePercent > 0 ? '+' : ''}${cat.changePercent.toLocaleString(
                              'vi-VN',
                            )}%)`
                          : ''}
                      </td>
                      <td className="px-gutter-md lg:px-gutter-lg py-3 text-right text-on-surface">
                        {cat.sharePercent.toLocaleString('vi-VN')}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </AppLayout>
  );
};
