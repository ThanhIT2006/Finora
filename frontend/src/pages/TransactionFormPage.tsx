import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Button } from '../components/common/Button';
import { InputField } from '../components/common/InputField';
import { ErrorState, LoadingState } from '../components/common/StateViews';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { categoryService } from '../services/categoryService';
import { transactionService } from '../services/transactionService';
import { aiService } from '../services/aiService';
import type { AiCategorySuggestion, PaymentMethod, TransactionType } from '../types';
import {
  formatAmountInput,
  formatDateDMY,
  parseAmountInput,
  parseDMYToISO,
} from '../utils/format';
import { validateDateDMY, validatePositiveAmount, validateRequiredText } from '../utils/validation';

const PAYMENT_METHODS: PaymentMethod[] = [
  'Ví MoMo',
  'Chuyển khoản',
  'Tiền mặt',
  'Thẻ ghi nợ',
  'Ví ZaloPay',
];

export const TransactionFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { switchDataMode } = useAuth();
  const { showToast } = useToast();

  const [txType, setTxType] = useState<TransactionType>('chi');
  const [amountText, setAmountText] = useState('');
  const [dateDmy, setDateDmy] = useState(() => formatDateDMY(new Date().toISOString().slice(0, 10)));
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Ví MoMo');
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // AI category suggestion state (BR-07: never auto-save/overwrite without user confirmation)
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<AiCategorySuggestion | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const { data, isLoading, error, isNetworkError, refetch } = useAsyncData(async () => {
    const categories = await categoryService.list();
    const existing = id ? await transactionService.getById(id) : null;
    return { categories, existing };
  }, [id]);

  useEffect(() => {
    if (data?.existing) {
      setTxType(data.existing.type);
      setAmountText(formatAmountInput(data.existing.amount));
      setDateDmy(formatDateDMY(data.existing.transactionDate));
      setDescription(data.existing.description);
      setCategoryId(data.existing.categoryId);
      setPaymentMethod(data.existing.paymentMethod);
    }
  }, [data?.existing]);

  const filteredCategories = useMemo(() => {
    return (data?.categories ?? []).filter((c) => c.type === txType);
  }, [data?.categories, txType]);

  const handleTypeChange = (nextType: TransactionType) => {
    setTxType(nextType);
    // BR-02: reset category when switching Thu/Chi so incompatible category isn't kept
    setCategoryId('');
    setAiSuggestion(null);
  };

  const handleRequestAiSuggestion = async () => {
    if (!description.trim()) {
      setErrors((p) => ({ ...p, description: 'Vui lòng nhập mô tả giao dịch trước khi dùng AI gợi ý.' }));
      return;
    }
    setIsAiLoading(true);
    setAiError(null);
    try {
      const suggestion = await aiService.suggestCategory({
        description: description.trim(),
        amount: parseAmountInput(amountText) || undefined,
        type: txType,
      });
      setAiSuggestion(suggestion);
    } catch (err) {
      // FR-15: AI errors must never block manual input
      setAiError(
        err instanceof Error
          ? `${err.message} Bạn vẫn có thể chọn danh mục thủ công.`
          : 'Dịch vụ AI tạm thời không phản hồi. Bạn vui lòng chọn danh mục thủ công.',
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountErr = validatePositiveAmount(amountText);
    const dateErr = validateDateDMY(dateDmy);
    const descErr = validateRequiredText(description, 'Mô tả giao dịch');
    const catErr = !categoryId ? 'Vui lòng chọn danh mục phù hợp.' : null;

    setErrors({ amount: amountErr, date: dateErr, description: descErr, category: catErr });
    if (amountErr || dateErr || descErr || catErr) return;

    const isoDate = parseDMYToISO(dateDmy)!;
    setIsSubmitting(true);
    try {
      const payload = {
        type: txType,
        amount: parseAmountInput(amountText),
        categoryId,
        transactionDate: isoDate,
        description: description.trim(),
        paymentMethod,
      };
      if (isEditing && id) {
        await transactionService.update(id, payload);
        showToast('Đã cập nhật giao dịch thành công!');
      } else {
        await transactionService.create(payload);
        showToast('Đã lưu giao dịch mới thành công!');
      }
      navigate('/transactions');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu giao dịch.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout
      title={isEditing ? 'Chỉnh sửa giao dịch' : 'Thêm / Chỉnh sửa giao dịch'}
      backTo="/transactions"
      backLabel="Quay lại danh sách giao dịch"
      hideMobileBottomNav
      extraActions={
        <Link
          to="/transactions/ocr"
          className="lg:hidden px-2.5 py-1.5 rounded bg-secondary-container text-on-secondary-container text-label-md"
        >
          Quét hóa đơn
        </Link>
      }
    >
      <div className="w-full max-w-3xl mx-auto">
        {isLoading ? (
          <LoadingState message="Đang tải biểu mẫu giao dịch..." />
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
        ) : (
          <section className="bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-xl shadow-sm">
            <header className="mb-gutter-lg pb-gutter-md border-b border-outline hidden sm:flex items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {isEditing ? 'Cập nhật thông tin giao dịch' : 'Thông tin giao dịch mới'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Nhập thông tin hoặc dùng AI để gợi ý danh mục phù hợp từ mô tả.
                </p>
              </div>
              <Link
                to="/transactions/ocr"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-secondary-container text-on-secondary-container hover:bg-primary-container text-label-md shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">document_scanner</span>
                <span>Đọc từ ảnh hóa đơn</span>
              </Link>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
              {/* Type toggle */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Loại giao dịch</span>
                <div className="grid grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => handleTypeChange('chi')}
                    className={`flex items-center justify-center gap-gutter-sm py-2.5 px-gutter-md rounded border font-semibold transition-colors duration-state-change ${
                      txType === 'chi'
                        ? 'border-danger bg-danger-container text-on-danger-container'
                        : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
                    <span className="font-label text-label-lg">Chi tiêu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange('thu')}
                    className={`flex items-center justify-center gap-gutter-sm py-2.5 px-gutter-md rounded border font-semibold transition-colors duration-state-change ${
                      txType === 'thu'
                        ? 'border-success bg-success-container text-on-success-container'
                        : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                    <span className="font-label text-label-lg">Thu nhập</span>
                  </button>
                </div>
              </div>

              {/* Amount & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <InputField
                  label="Số tiền (VND)"
                  type="text"
                  inputMode="numeric"
                  suffix="VND"
                  value={amountText}
                  onChange={(e) => {
                    setAmountText(formatAmountInput(e.target.value));
                    if (errors.amount) setErrors((p) => ({ ...p, amount: null }));
                  }}
                  placeholder="0"
                  error={errors.amount}
                  className="text-body-lg font-semibold tabular-nums"
                  required
                />

                <InputField
                  label="Ngày phát sinh"
                  type="text"
                  value={dateDmy}
                  onChange={(e) => {
                    setDateDmy(e.target.value);
                    if (errors.date) setErrors((p) => ({ ...p, date: null }));
                  }}
                  placeholder="DD/MM/YYYY"
                  error={errors.date}
                  className="tabular-nums"
                  required
                />
              </div>

              {/* Description */}
              <InputField
                label="Mô tả giao dịch"
                type="text"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) setErrors((p) => ({ ...p, description: null }));
                }}
                placeholder="Ví dụ: Cà phê Highlands và bánh mì buổi sáng..."
                error={errors.description}
                required
              />

              {/* Category + AI Suggest */}
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-end gap-gutter-md">
                  <label className="flex-1 min-w-[220px] flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">Danh mục</span>
                    <select
                      value={categoryId}
                      onChange={(e) => {
                        setCategoryId(e.target.value);
                        if (errors.category) setErrors((p) => ({ ...p, category: null }));
                      }}
                      className={`w-full rounded border bg-surface px-gutter-md py-2.5 text-body-md text-on-surface focus:outline-none focus:ring-1 ${
                        errors.category
                          ? 'border-danger focus:border-danger focus:ring-danger'
                          : 'border-outline-variant focus:border-secondary focus:ring-secondary'
                      }`}
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {filteredCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {errors.category && (
                      <span role="alert" className="font-body text-body-sm text-danger-text">
                        {errors.category}
                      </span>
                    )}
                  </label>

                  <Button
                    variant="ai"
                    icon="auto_awesome"
                    onClick={() => void handleRequestAiSuggestion()}
                    isLoading={isAiLoading}
                    className="py-2.5 w-full sm:w-auto"
                  >
                    Gợi ý danh mục bằng AI
                  </Button>
                </div>

                {aiError && (
                  <div
                    role="alert"
                    className="rounded-md border border-warning bg-warning-container/40 p-3 text-body-sm text-on-warning-container"
                  >
                    {aiError}
                  </div>
                )}

                {aiSuggestion && (
                  <div className="rounded-md border border-secondary bg-secondary-container/40 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]">psychology</span>
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-md">
                            Xem trước đề xuất AI
                          </span>
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-surface text-on-secondary-container text-label-md tabular-nums">
                            Độ tin cậy: {aiSuggestion.confidence}%
                          </span>
                        </div>
                        <p className="font-body text-body-md text-on-surface">
                          Danh mục đề xuất: <strong>{aiSuggestion.categoryName}</strong>
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          AI chỉ đề xuất, hệ thống không tự động lưu hoặc thay đổi khi bạn chưa xác nhận.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-gutter-xs">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setAiSuggestion(null)}
                      >
                        Chọn lại thủ công
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          setCategoryId(aiSuggestion.categoryId);
                          setErrors((p) => ({ ...p, category: null }));
                          showToast(`Đã chọn danh mục "${aiSuggestion.categoryName}".`);
                        }}
                      >
                        Xác nhận đề xuất
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Method */}
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Phương thức thanh toán</span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-2.5 text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </label>

              {/* Footer */}
              <footer className="pt-gutter-md border-t border-outline flex items-center justify-end gap-gutter-sm">
                <Link
                  to="/transactions"
                  className="px-gutter-lg py-2.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-label-lg"
                >
                  Hủy
                </Link>
                <Button type="submit" size="lg" isLoading={isSubmitting}>
                  {isEditing ? 'Lưu thay đổi' : 'Lưu giao dịch'}
                </Button>
              </footer>
            </form>
          </section>
        )}
      </div>
    </AppLayout>
  );
};
