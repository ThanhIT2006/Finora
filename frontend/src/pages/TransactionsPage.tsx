import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Button } from '../components/common/Button';
import { InputField } from '../components/common/InputField';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import { transactionService } from '../services/transactionService';
import { categoryService } from '../services/categoryService';
import type { PaymentMethod, Transaction, TransactionType } from '../types';
import {
  formatAmountInput,
  formatCurrencySigned,
  formatCurrencyVND,
  formatDateDMY,
  parseAmountInput,
  parseDMYToISO,
  parseMonthKey,
} from '../utils/format';
import { validateDateDMY, validatePositiveAmount, validateRequiredText } from '../utils/validation';

const PAYMENT_METHODS: PaymentMethod[] = [
  'Ví MoMo',
  'Chuyển khoản',
  'Tiền mặt',
  'Thẻ ghi nợ',
  'Ví ZaloPay',
];

export const TransactionsPage: React.FC = () => {
  const { selectedMonthKey, switchDataMode } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const { month, year } = parseMonthKey(selectedMonthKey);

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [fromDateDmy, setFromDateDmy] = useState<string>('');
  const [toDateDmy, setToDateDmy] = useState<string>('');
  const [page, setPage] = useState(1);

  // Modals state
  const [softDeleteTarget, setSoftDeleteTarget] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState<Transaction | null>(null);
  const [editType, setEditType] = useState<TransactionType>('chi');
  const [editAmountText, setEditAmountText] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editDateDmy, setEditDateDmy] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPaymentMethod, setEditPaymentMethod] = useState<string>('Ví MoMo');
  const [editErrors, setEditErrors] = useState<Record<string, string | null>>({});
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const unsaved = useUnsavedChanges();

  const fromIso = fromDateDmy ? parseDMYToISO(fromDateDmy) ?? undefined : undefined;
  const toIso = toDateDmy ? parseDMYToISO(toDateDmy) ?? undefined : undefined;

  const { data, isLoading, error, isNetworkError, refetch } = useAsyncData(async () => {
    const [txPage, allForMonth, categories] = await Promise.all([
      transactionService.list({
        month,
        year,
        search,
        type: typeFilter,
        categoryId: categoryFilter || undefined,
        fromDate: fromIso,
        toDate: toIso,
        page,
        pageSize: 6,
      }),
      transactionService.list({
        month,
        year,
        fromDate: fromIso,
        toDate: toIso,
        page: 1,
        pageSize: 1000,
      }),
      categoryService.list(),
    ]);
    return { txPage, allForMonth, categories };
  }, [month, year, search, typeFilter, categoryFilter, fromIso, toIso, page]);

  const monthTotals = useMemo(() => {
    const list = data?.allForMonth.items ?? [];
    const totalIncome = list.filter((t) => t.type === 'thu').reduce((s, t) => s + t.amount, 0);
    const totalExpense = list.filter((t) => t.type === 'chi').reduce((s, t) => s + t.amount, 0);
    return { totalIncome, totalExpense };
  }, [data]);

  const filteredEditCategories = useMemo(() => {
    return (data?.categories ?? []).filter((c) => c.type === editType);
  }, [data?.categories, editType]);

  const openEditModal = (tx: Transaction) => {
    setEditTarget(tx);
    setEditType(tx.type);
    setEditAmountText(formatAmountInput(tx.amount));
    setEditCategoryId(tx.categoryId);
    setEditDateDmy(formatDateDMY(tx.transactionDate));
    setEditDescription(tx.description);
    setEditPaymentMethod(tx.paymentMethod);
    setEditErrors({});
    unsaved.resetDirty();
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    const amountErr = validatePositiveAmount(editAmountText);
    const dateErr = validateDateDMY(editDateDmy);
    const descErr = validateRequiredText(editDescription, 'Mô tả giao dịch');
    const catErr = !editCategoryId ? 'Vui lòng chọn danh mục.' : null;
    setEditErrors({ amount: amountErr, date: dateErr, description: descErr, category: catErr });
    if (amountErr || dateErr || descErr || catErr) return;

    const isoDate = parseDMYToISO(editDateDmy)!;
    setIsSavingEdit(true);
    try {
      await transactionService.update(editTarget.id, {
        type: editType,
        amount: parseAmountInput(editAmountText),
        categoryId: editCategoryId,
        transactionDate: isoDate,
        description: editDescription.trim(),
        paymentMethod: editPaymentMethod,
      });
      unsaved.resetDirty();
      setEditTarget(null);
      showToast('Đã cập nhật giao dịch thành công');
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể cập nhật giao dịch.', 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmSoftDelete = async () => {
    if (!softDeleteTarget) return;
    setIsDeleting(true);
    try {
      await transactionService.softDelete(softDeleteTarget.id);
      setSoftDeleteTarget(null);
      showToast('Đã chuyển giao dịch vào thùng rác');
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xóa giao dịch.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: TableColumn<Transaction>[] = [
    {
      key: 'date',
      header: 'Ngày',
      render: (tx) => (
        <span className="font-body text-body-md text-on-surface-variant tabular-nums">
          {formatDateDMY(tx.transactionDate)}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Nội dung giao dịch',
      render: (tx) => (
        <span className="font-body text-body-md text-on-surface font-medium">{tx.description}</span>
      ),
    },
    {
      key: 'category',
      header: 'Danh mục',
      render: (tx) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-on-surface text-label-md">
          {tx.categoryName}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Loại giao dịch',
      render: (tx) => (
        <span
          className={`inline-flex px-2.5 py-1 rounded-full text-label-md ${
            tx.type === 'thu'
              ? 'bg-success-container text-on-success-container'
              : 'bg-danger-container text-on-danger-container'
          }`}
        >
          {tx.type === 'thu' ? 'Thu' : 'Chi'}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Số tiền',
      align: 'right',
      render: (tx) => (
        <span
          className={`font-body text-body-md font-semibold tabular-nums ${
            tx.type === 'thu' ? 'text-success-text' : 'text-danger-text'
          }`}
        >
          {formatCurrencySigned(tx.amount, tx.type)}
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Phương thức thanh toán',
      render: (tx) => (
        <span className="font-body text-body-sm text-on-surface-variant">{tx.paymentMethod}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      align: 'right',
      render: (tx) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditModal(tx)}
            aria-label={`Sửa giao dịch ${tx.description}`}
            className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
          </button>
          <button
            type="button"
            onClick={() => setSoftDeleteTarget(tx)}
            aria-label={`Xóa giao dịch ${tx.description}`}
            className="p-1.5 rounded text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      ),
    },
  ];

  const txPage = data?.txPage;
  const startIndex = txPage && txPage.total > 0 ? (txPage.page - 1) * txPage.pageSize + 1 : 0;
  const endIndex = txPage ? Math.min(txPage.page * txPage.pageSize, txPage.total) : 0;

  return (
    <AppLayout
      title="Quản lý giao dịch"
      showMonthSelector
      extraActions={
        <div className="flex lg:hidden items-center gap-1.5">
          <Link
            to="/transactions/ocr"
            className="px-2.5 py-1.5 rounded bg-secondary-container text-on-secondary-container text-label-md"
          >
            Quét AI
          </Link>
          <Link
            to="/transactions/new"
            className="px-2.5 py-1.5 rounded bg-primary text-on-primary text-label-md"
          >
            + Thêm
          </Link>
        </div>
      }
    >
      {/* Summary & Desktop Actions */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-gutter-sm lg:gap-gutter-md w-full sm:w-auto">
          <div className="bg-surface border border-outline rounded-lg px-3 lg:px-gutter-lg py-3 lg:py-gutter-md flex items-center gap-gutter-sm lg:gap-gutter-md shadow-sm">
            <span className="hidden sm:inline-flex w-9 h-9 rounded bg-success-container text-on-success-container items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">arrow_downward</span>
            </span>
            <div>
              <p className="font-body text-body-sm text-on-surface-variant">Tổng thu</p>
              <p className="font-title text-title-md lg:text-title-lg text-success-text tabular-nums">
                +{formatCurrencyVND(monthTotals.totalIncome)}
              </p>
            </div>
          </div>

          <div className="bg-surface border border-outline rounded-lg px-3 lg:px-gutter-lg py-3 lg:py-gutter-md flex items-center gap-gutter-sm lg:gap-gutter-md shadow-sm">
            <span className="hidden sm:inline-flex w-9 h-9 rounded bg-danger-container text-on-danger-container items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">arrow_upward</span>
            </span>
            <div>
              <p className="font-body text-body-sm text-on-surface-variant">Tổng chi</p>
              <p className="font-title text-title-md lg:text-title-lg text-danger-text tabular-nums">
                -{formatCurrencyVND(monthTotals.totalExpense)}
              </p>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-gutter-sm">
          <Link
            to="/transactions/ocr"
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px] text-on-secondary-container">
              document_scanner
            </span>
            <span className="font-label text-label-lg">Đọc hóa đơn AI</span>
          </Link>
          <Link
            to="/transactions/new"
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-on-secondary-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span className="font-label text-label-lg">Thêm giao dịch</span>
          </Link>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm w-full">
          <div className="relative flex items-center flex-1 min-w-[200px] sm:flex-initial">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 pointer-events-none">
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo mô tả giao dịch..."
              className="w-full sm:w-64 rounded border border-outline-variant bg-surface pl-9 pr-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none"
            />
          </div>

          <div
            className="inline-flex rounded bg-surface-container p-1 w-full sm:w-auto grid grid-cols-3 sm:flex"
            role="group"
            aria-label="Lọc loại giao dịch"
          >
            {(['all', 'thu', 'chi'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTypeFilter(t);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded text-body-sm transition-colors duration-state-change ${
                  typeFilter === t
                    ? 'bg-surface text-on-surface font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t === 'all' ? 'Tất cả' : t === 'thu' ? 'Thu' : 'Chi'}
              </button>
            ))}
          </div>

          <select
            aria-label="Lọc theo danh mục"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
          >
            <option value="">Tất cả danh mục</option>
            {(data?.categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type === 'thu' ? 'Thu' : 'Chi'})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={fromDateDmy}
              onChange={(e) => {
                setFromDateDmy(e.target.value);
                setPage(1);
              }}
              placeholder="Từ DD/MM/YYYY"
              aria-label="Từ ngày"
              className="w-32 rounded border border-outline-variant bg-surface px-2.5 py-2 text-body-sm text-on-surface tabular-nums focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
            <span className="text-on-surface-variant text-body-sm">-</span>
            <input
              type="text"
              value={toDateDmy}
              onChange={(e) => {
                setToDateDmy(e.target.value);
                setPage(1);
              }}
              placeholder="Đến DD/MM/YYYY"
              aria-label="Đến ngày"
              className="w-32 rounded border border-outline-variant bg-surface px-2.5 py-2 text-body-sm text-on-surface tabular-nums focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
          </div>

          {(search || typeFilter !== 'all' || categoryFilter || fromDateDmy || toDateDmy) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setCategoryFilter('');
                setFromDateDmy('');
                setToDateDmy('');
                setPage(1);
              }}
            >
              Xóa bộ lọc
            </Button>
          )}
        </div>
      </section>

      {/* Content */}
      {isLoading ? (
        <LoadingState message="Đang tải danh sách giao dịch..." />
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
      ) : !txPage || txPage.items.length === 0 ? (
        <EmptyState
          icon="receipt_long"
          title="Chưa có giao dịch phù hợp"
          description="Không tìm thấy giao dịch nào theo điều kiện lọc hiện tại. Bạn có thể thêm giao dịch mới hoặc điều chỉnh bộ lọc."
          action={
            <Link
              to="/transactions/new"
              className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary text-label-lg"
            >
              Thêm giao dịch
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block">
            <DataTable
              columns={columns}
              data={txPage.items}
              rowKey={(tx) => tx.id}
              footer={
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    Hiển thị {startIndex}–{endIndex} trên {txPage.total} giao dịch
                  </span>
                  <nav aria-label="Phân trang" className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={txPage.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded border border-outline bg-surface text-on-surface-variant hover:bg-surface-container disabled:opacity-50 disabled:cursor-not-allowed text-body-sm"
                    >
                      Trước
                    </button>
                    {Array.from({ length: txPage.totalPages }, (_, i) => i + 1).map((pNum) => (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => setPage(pNum)}
                        className={`px-3 py-1.5 rounded text-body-sm ${
                          pNum === txPage.page
                            ? 'bg-primary text-on-primary font-semibold'
                            : 'border border-outline bg-surface text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        {pNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={txPage.page >= txPage.totalPages}
                      onClick={() => setPage((p) => Math.min(txPage.totalPages, p + 1))}
                      className="px-3 py-1.5 rounded border border-outline bg-surface text-on-surface hover:bg-surface-container disabled:opacity-50 disabled:cursor-not-allowed text-body-sm"
                    >
                      Sau
                    </button>
                  </nav>
                </div>
              }
            />
          </div>

          {/* Mobile Card List (Screen 13) */}
          <section className="md:hidden flex flex-col gap-gutter-sm">
            {txPage.items.map((tx) => (
              <article
                key={tx.id}
                className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-body-md font-semibold text-on-surface">{tx.description}</h2>
                    <p className="text-body-sm text-on-surface-variant">
                      {formatDateDMY(tx.transactionDate)} • {tx.paymentMethod}
                    </p>
                  </div>
                  <span
                    className={`text-body-md font-bold tabular-nums shrink-0 ${
                      tx.type === 'thu' ? 'text-success-text' : 'text-danger-text'
                    }`}
                  >
                    {formatCurrencySigned(tx.amount, tx.type)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-outline">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-label-md ${
                      tx.type === 'thu'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-surface-container text-on-surface'
                    }`}
                  >
                    {tx.categoryName}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(tx)}
                      className="text-label-md text-on-surface-variant font-semibold"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => setSoftDeleteTarget(tx)}
                      className="text-label-md text-danger-text font-semibold"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {txPage.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={txPage.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Trước
                </Button>
                <span className="text-body-sm text-on-surface-variant tabular-nums">
                  Trang {txPage.page} / {txPage.totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={txPage.page >= txPage.totalPages}
                  onClick={() => setPage((p) => Math.min(txPage.totalPages, p + 1))}
                >
                  Sau
                </Button>
              </div>
            )}
          </section>
        </>
      )}

      {/* Soft Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(softDeleteTarget)}
        onClose={() => setSoftDeleteTarget(null)}
        onConfirm={handleConfirmSoftDelete}
        title="Chuyển vào thùng rác?"
        description={`Giao dịch "${softDeleteTarget?.description ?? ''}" sẽ được chuyển vào thùng rác. Bạn có thể khôi phục lại bất cứ lúc nào.`}
        confirmLabel="Chuyển vào thùng rác"
        tone="warning"
        icon="delete_sweep"
        isLoading={isDeleting}
      />

      {/* Edit Transaction Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => unsaved.attemptClose(() => setEditTarget(null))}
        title="Chỉnh sửa giao dịch"
        subtitle="Cập nhật thông tin giao dịch và nhấn lưu thay đổi."
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-gutter-md" noValidate>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Loại giao dịch</span>
              <select
                value={editType}
                onChange={(e) => {
                  const nextType = e.target.value as TransactionType;
                  setEditType(nextType);
                  const firstValid = (data?.categories ?? []).find((c) => c.type === nextType);
                  setEditCategoryId(firstValid?.id ?? '');
                  unsaved.markDirty();
                }}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md"
              >
                <option value="chi">Chi tiêu</option>
                <option value="thu">Thu nhập</option>
              </select>
            </label>

            <InputField
              label="Số tiền (VND)"
              type="text"
              inputMode="numeric"
              value={editAmountText}
              onChange={(e) => {
                setEditAmountText(formatAmountInput(e.target.value));
                unsaved.markDirty();
              }}
              error={editErrors.amount}
              className="font-semibold tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Danh mục</span>
              <select
                value={editCategoryId}
                onChange={(e) => {
                  setEditCategoryId(e.target.value);
                  unsaved.markDirty();
                }}
                className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md"
              >
                <option value="">-- Chọn danh mục --</option>
                {filteredEditCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {editErrors.category && (
                <span className="text-body-sm text-danger-text">{editErrors.category}</span>
              )}
            </label>

            <InputField
              label="Ngày phát sinh"
              type="text"
              placeholder="DD/MM/YYYY"
              value={editDateDmy}
              onChange={(e) => {
                setEditDateDmy(e.target.value);
                unsaved.markDirty();
              }}
              error={editErrors.date}
              className="tabular-nums"
            />
          </div>

          <InputField
            label="Mô tả"
            type="text"
            value={editDescription}
            onChange={(e) => {
              setEditDescription(e.target.value);
              unsaved.markDirty();
            }}
            error={editErrors.description}
          />

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Phương thức thanh toán</span>
            <select
              value={editPaymentMethod}
              onChange={(e) => {
                setEditPaymentMethod(e.target.value);
                unsaved.markDirty();
              }}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
          </label>

          <footer className="pt-gutter-sm border-t border-outline flex items-center justify-end gap-gutter-sm">
            <Button
              variant="secondary"
              onClick={() => unsaved.attemptClose(() => setEditTarget(null))}
            >
              Hủy
            </Button>
            <Button type="submit" isLoading={isSavingEdit}>
              Lưu thay đổi
            </Button>
          </footer>
        </form>
      </Modal>

      {/* Unsaved Changes Warning Dialog */}
      <ConfirmDialog
        isOpen={unsaved.showUnsavedPrompt}
        onClose={unsaved.stayEditing}
        onConfirm={unsaved.discardChanges}
        title="Thay đổi chưa được lưu"
        description="Bạn có thay đổi chưa được lưu. Bạn có chắc chắn muốn thoát?"
        cancelLabel="Tiếp tục chỉnh sửa"
        confirmLabel="Thoát không lưu"
        tone="danger"
        icon="warning"
      />
    </AppLayout>
  );
};
