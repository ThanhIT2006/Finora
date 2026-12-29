import React, { useMemo, useState } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { Button } from '../components/common/Button';
import { InputField } from '../components/common/InputField';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { budgetService } from '../services/budgetService';
import { categoryService } from '../services/categoryService';
import { AVAILABLE_MONTHS } from '../layouts/navItems';
import type { Budget } from '../types';
import {
  formatAmountInput,
  formatCompactMillion,
  formatCurrencyVND,
  formatMonthKey,
  parseAmountInput,
  parseMonthKey,
} from '../utils/format';
import { validatePositiveAmount } from '../utils/validation';

export const BudgetsPage: React.FC = () => {
  const { selectedMonthKey, setSelectedMonthKey, switchDataMode } = useAuth();
  const { showToast } = useToast();
  const { month, year } = parseMonthKey(selectedMonthKey);

  // Create form state
  const [formMonthKey, setFormMonthKey] = useState(selectedMonthKey);
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formLimitText, setFormLimitText] = useState('2.000.000');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSavingNew, setIsSavingNew] = useState(false);

  // Edit modal
  const [editTarget, setEditTarget] = useState<Budget | null>(null);
  const [editLimitText, setEditLimitText] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Soft delete modal
  const [deleteTarget, setDeleteTarget] = useState<Budget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data, isLoading, error, isNetworkError, refetch } = useAsyncData(async () => {
    const [budgets, categories] = await Promise.all([
      budgetService.list(month, year),
      categoryService.list(),
    ]);
    return { budgets, categories };
  }, [month, year]);

  const expenseCategories = useMemo(
    () => (data?.categories ?? []).filter((c) => c.type === 'chi'),
    [data?.categories],
  );

  const effectiveFormCatId = formCategoryId || expenseCategories[0]?.id || '';

  const totals = useMemo(() => {
    const list = data?.budgets ?? [];
    const totalLimit = list.reduce((s, b) => s + b.limitAmount, 0);
    const totalSpent = list.reduce((s, b) => s + b.spentAmount, 0);
    return {
      totalLimit,
      totalSpent,
      totalRemaining: totalLimit - totalSpent,
    };
  }, [data?.budgets]);

  const handleCreateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const amtErr = validatePositiveAmount(formLimitText, 'Hạn mức ngân sách');
    if (amtErr) {
      setFormError(amtErr);
      return;
    }
    if (!effectiveFormCatId) {
      setFormError('Vui lòng chọn danh mục chi tiêu.');
      return;
    }
    setFormError(null);
    setIsSavingNew(true);
    try {
      const targetPeriod = parseMonthKey(formMonthKey);
      await budgetService.upsert({
        categoryId: effectiveFormCatId,
        month: targetPeriod.month,
        year: targetPeriod.year,
        limitAmount: parseAmountInput(formLimitText),
      });
      setSelectedMonthKey(formMonthKey);
      showToast('Đã lưu thiết lập ngân sách thành công!');
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu ngân sách.', 'error');
    } finally {
      setIsSavingNew(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const amtErr = validatePositiveAmount(editLimitText, 'Hạn mức ngân sách');
    if (amtErr) {
      setEditError(amtErr);
      return;
    }
    setEditError(null);
    setIsSavingEdit(true);
    try {
      await budgetService.update(editTarget.id, {
        categoryId: editTarget.categoryId,
        month: editTarget.month,
        year: editTarget.year,
        limitAmount: parseAmountInput(editLimitText),
      });
      setEditTarget(null);
      showToast('Đã cập nhật hạn mức ngân sách!');
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể cập nhật ngân sách.', 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await budgetService.softDelete(deleteTarget.id);
      setDeleteTarget(null);
      showToast('Đã chuyển ngân sách vào thùng rác');
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xóa ngân sách.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AppLayout
      title="Ngân sách của tôi"
      showMonthSelector
      extraActions={
        <Button
          size="sm"
          icon="add"
          className="lg:hidden"
          onClick={() => {
            document.getElementById('thiet-lap-ngan-sach')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Thiết lập
        </Button>
      }
    >
      {/* Top 3 Summary Cards + Action */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="grid grid-cols-3 gap-2 sm:gap-gutter-md flex-1">
          <article className="bg-surface border border-outline rounded-lg p-3 lg:p-gutter-lg shadow-sm">
            <p className="font-body text-label-md lg:text-body-sm text-on-surface-variant mb-1">
              Tổng ngân sách
            </p>
            <p className="font-headline text-body-md sm:text-title-lg lg:text-headline-lg font-bold text-on-surface tabular-nums">
              <span className="hidden sm:inline">{formatCurrencyVND(totals.totalLimit)}</span>
              <span className="sm:hidden">{formatCompactMillion(totals.totalLimit)}</span>
            </p>
          </article>
          <article className="bg-surface border border-outline rounded-lg p-3 lg:p-gutter-lg shadow-sm">
            <p className="font-body text-label-md lg:text-body-sm text-on-surface-variant mb-1">
              Tổng đã chi
            </p>
            <p className="font-headline text-body-md sm:text-title-lg lg:text-headline-lg font-bold text-danger-text tabular-nums">
              <span className="hidden sm:inline">{formatCurrencyVND(totals.totalSpent)}</span>
              <span className="sm:hidden">{formatCompactMillion(totals.totalSpent)}</span>
            </p>
          </article>
          <article className="bg-surface border border-outline rounded-lg p-3 lg:p-gutter-lg shadow-sm">
            <p className="font-body text-label-md lg:text-body-sm text-on-surface-variant mb-1">
              Số tiền còn lại
            </p>
            <p
              className={`font-headline text-body-md sm:text-title-lg lg:text-headline-lg font-bold tabular-nums ${
                totals.totalRemaining < 0 ? 'text-danger-text' : 'text-success-text'
              }`}
            >
              <span className="hidden sm:inline">{formatCurrencyVND(totals.totalRemaining)}</span>
              <span className="sm:hidden">{formatCompactMillion(totals.totalRemaining)}</span>
            </p>
          </article>
        </div>

        <a
          href="#thiet-lap-ngan-sach"
          className="hidden lg:inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-on-secondary-container transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span className="font-label text-label-lg">Thiết lập ngân sách</span>
        </a>
      </section>

      {isLoading ? (
        <LoadingState message="Đang tải tiến độ ngân sách..." />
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
      ) : !data || data.budgets.length === 0 ? (
        <EmptyState
          icon="account_balance_wallet"
          title={`Chưa có ngân sách trong tháng ${selectedMonthKey}`}
          description="Thiết lập hạn mức chi tiêu theo từng danh mục ở biểu mẫu bên dưới để theo dõi tiến độ và cảnh báo vượt mức."
        />
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-sm lg:gap-gutter-lg">
          {data.budgets.map((b) => {
            const pctClamped = Math.min(100, Math.max(0, b.usagePercent));
            const statusMeta =
              b.status === 'exceeded'
                ? {
                    cardBorder: 'border-danger',
                    iconWrap: 'bg-danger-container text-on-danger-container',
                    badge: 'bg-danger-container text-on-danger-container',
                    badgeLabel: 'Vượt ngân sách',
                    bar: 'bg-danger',
                    pctText: 'text-danger-text',
                  }
                : b.status === 'warning'
                  ? {
                      cardBorder: 'border-outline',
                      iconWrap: 'bg-warning-container text-on-warning-container',
                      badge: 'bg-warning-container text-on-warning-container',
                      badgeLabel: 'Gần hết ngân sách',
                      bar: 'bg-warning',
                      pctText: 'text-on-warning-container',
                    }
                  : {
                      cardBorder: 'border-outline',
                      iconWrap: 'bg-primary-container text-on-primary-container',
                      badge: 'bg-success-container text-on-success-container',
                      badgeLabel: 'Bình thường',
                      bar: 'bg-success',
                      pctText: 'text-success-text',
                    };

            return (
              <article
                key={b.id}
                className={`bg-surface border ${statusMeta.cardBorder} rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`w-10 h-10 rounded inline-flex items-center justify-center shrink-0 ${statusMeta.iconWrap}`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {b.categoryIcon || 'category'}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-on-surface truncate">
                        {b.categoryName}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        Hạn mức: {formatCurrencyVND(b.limitAmount)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full text-label-md ${statusMeta.badge}`}
                  >
                    {statusMeta.badgeLabel}
                  </span>
                </header>

                <div>
                  <div className="flex items-center justify-between text-body-sm mb-1.5 tabular-nums">
                    <span className="text-on-surface">
                      Đã chi: <strong>{formatCurrencyVND(b.spentAmount)}</strong>
                    </span>
                    <span className={`font-semibold ${statusMeta.pctText}`}>{b.usagePercent}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ${statusMeta.bar}`}
                      style={{ width: `${pctClamped}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p
                      className={`text-body-sm tabular-nums ${
                        b.status === 'exceeded' ? 'text-danger-text font-medium' : 'text-on-surface-variant'
                      }`}
                    >
                      {b.status === 'exceeded'
                        ? `Vượt hạn mức: ${formatCurrencyVND(Math.abs(b.remainingAmount))}`
                        : `Còn lại: ${formatCurrencyVND(b.remainingAmount)}`}
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditTarget(b);
                          setEditLimitText(formatAmountInput(b.limitAmount));
                          setEditError(null);
                        }}
                        aria-label={`Sửa ngân sách ${b.categoryName}`}
                        className="p-1 rounded text-on-surface-variant hover:bg-surface-container"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        aria-label={`Xóa ngân sách ${b.categoryName}`}
                        className="p-1 rounded text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Create Budget Form */}
      <section
        id="thiet-lap-ngan-sach"
        className="bg-surface border border-outline rounded-lg p-gutter-lg shadow-sm"
      >
        <h2 className="font-title text-title-md text-on-surface mb-gutter-md">
          Thiết lập ngân sách mới
        </h2>
        <form
          onSubmit={handleCreateBudget}
          className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md items-start"
          noValidate
        >
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Tháng / Năm</span>
            <select
              value={formMonthKey}
              onChange={(e) => setFormMonthKey(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary tabular-nums"
            >
              {AVAILABLE_MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Danh mục chi</span>
            <select
              value={effectiveFormCatId}
              onChange={(e) => setFormCategoryId(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
            >
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <InputField
            label="Hạn mức (VND)"
            inputMode="numeric"
            value={formLimitText}
            onChange={(e) => {
              setFormLimitText(formatAmountInput(e.target.value));
              if (formError) setFormError(null);
            }}
            error={formError}
            className="tabular-nums"
          />

          <div className="sm:pt-5">
            <Button type="submit" isLoading={isSavingNew} className="w-full py-2.5">
              Lưu ngân sách
            </Button>
          </div>
        </form>
      </section>

      {/* Edit Budget Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Chỉnh sửa ngân sách"
        maxWidthClass="max-w-md"
      >
        {editTarget && (
          <form onSubmit={handleSaveEdit} className="flex flex-col gap-gutter-md" noValidate>
            <InputField
              label="Tháng / Năm"
              value={formatMonthKey(editTarget.month, editTarget.year)}
              disabled
            />
            <InputField label="Danh mục chi" value={editTarget.categoryName} disabled />
            <InputField
              label="Hạn mức ngân sách (VND)"
              inputMode="numeric"
              value={editLimitText}
              onChange={(e) => {
                setEditLimitText(formatAmountInput(e.target.value));
                if (editError) setEditError(null);
              }}
              error={editError}
              className="font-semibold tabular-nums"
            />
            <footer className="pt-gutter-sm border-t border-outline flex justify-end gap-gutter-sm">
              <Button variant="secondary" onClick={() => setEditTarget(null)}>
                Hủy
              </Button>
              <Button type="submit" isLoading={isSavingEdit}>
                Lưu thay đổi
              </Button>
            </footer>
          </form>
        )}
      </Modal>

      {/* Soft Delete Budget Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Chuyển ngân sách vào thùng rác?"
        description={`Ngân sách "${deleteTarget?.categoryName ?? ''}" kỳ ${
          deleteTarget ? formatMonthKey(deleteTarget.month, deleteTarget.year) : ''
        } sẽ được chuyển vào thùng rác.`}
        confirmLabel="Chuyển vào thùng rác"
        tone="warning"
        icon="delete_sweep"
        isLoading={isDeleting}
      />
    </AppLayout>
  );
};
