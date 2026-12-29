import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Button } from '../components/common/Button';
import { InputField } from '../components/common/InputField';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { aiService } from '../services/aiService';
import { categoryService } from '../services/categoryService';
import { transactionService } from '../services/transactionService';
import type { ExtractionStatus, ReceiptLineItem } from '../types';
import {
  formatAmountInput,
  formatCurrencyVND,
  formatDateDMY,
  parseAmountInput,
  parseDMYToISO,
} from '../utils/format';
import {
  validateDateDMY,
  validatePositiveAmount,
  validateReceiptFile,
  validateRequiredText,
} from '../utils/validation';
import receiptSampleImg from '../assets/images/receipt_sample.jpg';

export const ReceiptOCRPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();
  const { dataMode, switchDataMode } = useAuth();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(receiptSampleImg);
  const [status, setStatus] = useState<ExtractionStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  // Editable extracted fields (FR-12: user reviews, edits, and confirms before saving)
  const [merchant, setMerchant] = useState('');
  const [receiptDateDmy, setReceiptDateDmy] = useState('');
  const [totalAmountText, setTotalAmountText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [items, setItems] = useState<ReceiptLineItem[]>([]);
  const [isCreatingTx, setIsCreatingTx] = useState(false);

  const { data: categories } = useAsyncData(() => categoryService.list(), []);
  const expenseCategories = (categories ?? []).filter((c) => c.type === 'chi');

  const runOcrScan = async (file?: File) => {
    setStatus('loading');
    setErrorMessage(null);
    try {
      const result = await aiService.scanReceipt(file);
      if (result.extractionStatus === 'failed') {
        setStatus('error');
        setErrorMessage(
          result.errorMessage ||
            'Ảnh bị mờ hoặc thiếu sáng. Bạn có thể chọn ảnh rõ nét hơn hoặc nhập giao dịch thủ công.',
        );
        return;
      }
      setReceiptId(result.receiptId);
      setMerchant(result.merchant);
      setReceiptDateDmy(formatDateDMY(result.receiptDate));
      setTotalAmountText(formatAmountInput(result.totalAmount));
      setCategoryId(result.suggestedCategoryId || expenseCategories[0]?.id || '');
      setItems(result.items);
      setStatus('success');
      showToast('Đã trích xuất thông tin hóa đơn thành công!');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Không thể kết nối dịch vụ OCR. Bạn có thể thử lại hoặc nhập thủ công.',
      );
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const validationErr = validateReceiptFile(file);
    if (validationErr) {
      showToast(validationErr, 'error');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    void runOcrScan(file);
  };

  const handleConfirmCreateTransaction = async () => {
    const merchantErr = validateRequiredText(merchant, 'Tên cửa hàng');
    const dateErr = validateDateDMY(receiptDateDmy);
    const amountErr = validatePositiveAmount(totalAmountText, 'Tổng tiền');
    const chosenCatId = categoryId || expenseCategories[0]?.id;

    if (merchantErr || dateErr || amountErr || !chosenCatId) {
      showToast(
        merchantErr || dateErr || amountErr || 'Vui lòng chọn danh mục chi tiêu.',
        'error',
      );
      return;
    }

    setIsCreatingTx(true);
    try {
      await transactionService.create({
        type: 'chi',
        amount: parseAmountInput(totalAmountText),
        categoryId: chosenCatId,
        transactionDate: parseDMYToISO(receiptDateDmy)!,
        description: merchant.trim(),
        paymentMethod: 'Ví MoMo',
        receiptId,
      });
      showToast('Đã tạo giao dịch từ hóa đơn OCR!');
      navigate('/transactions');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tạo giao dịch.', 'error');
    } finally {
      setIsCreatingTx(false);
    }
  };

  return (
    <AppLayout
      title="AI đọc hóa đơn (OCR)"
      backTo="/transactions"
      backLabel="Quay lại giao dịch"
      extraActions={
        status === 'success' ? (
          <span className="lg:hidden px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-md">
            Thành công
          </span>
        ) : null
      }
    >
      {/* 3-Step Workflow Bar */}
      <section className="bg-surface border border-outline rounded-lg px-gutter-md lg:px-gutter-lg py-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <ol className="flex flex-wrap items-center gap-gutter-sm lg:gap-gutter-md text-body-sm">
          <li className="inline-flex items-center gap-2 text-on-surface font-medium">
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary inline-flex items-center justify-center text-label-md">
              1
            </span>
            <span>Tải ảnh hóa đơn</span>
          </li>
          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
            chevron_right
          </span>
          <li className="inline-flex items-center gap-2 text-on-surface font-medium">
            <span
              className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-label-md ${
                status === 'success'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              2
            </span>
            <span>Xem trước &amp; chỉnh sửa kết quả OCR</span>
          </li>
          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
            chevron_right
          </span>
          <li className="inline-flex items-center gap-2 text-on-surface-variant">
            <span className="w-6 h-6 rounded-full bg-surface-container text-on-surface-variant inline-flex items-center justify-center text-label-md">
              3
            </span>
            <span>Xác nhận và tạo giao dịch</span>
          </li>
        </ol>

        <div className="flex items-center gap-gutter-sm">
          <Button
            variant="ai"
            size="sm"
            icon="document_scanner"
            onClick={() => void runOcrScan(selectedFile ?? undefined)}
            isLoading={status === 'loading'}
          >
            {status === 'idle' ? 'Quét ảnh mẫu bằng AI' : 'Quét lại hóa đơn'}
          </Button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: Upload / Image Preview */}
        <section className="lg:col-span-5 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-title text-title-md text-on-surface">Ảnh hóa đơn</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Kéo thả ảnh hóa đơn vào khung hoặc chọn ảnh từ thiết bị.
            </p>
          </header>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files[0]);
            }}
            className="border-2 border-dashed border-outline-variant rounded-lg bg-surface-container-low p-gutter-md flex flex-col items-center text-center gap-gutter-sm"
          >
            <img
              src={previewUrl}
              alt="Ảnh hóa đơn tải lên"
              className="w-full h-56 lg:h-72 object-cover rounded border border-outline"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs">
              <Button
                variant="secondary"
                size="sm"
                icon="upload_file"
                onClick={() => fileInputRef.current?.click()}
              >
                Chọn ảnh từ thiết bị
              </Button>
              <span className="font-body text-body-sm text-on-surface-variant">
                Hỗ trợ JPG, PNG (tối đa 10MB)
              </span>
            </div>
          </div>
        </section>

        {/* Right: OCR Result */}
        <section className="lg:col-span-7 bg-surface border border-outline rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
          {status === 'idle' && (
            <div className="py-section flex flex-col items-center text-center gap-gutter-md">
              <span className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">document_scanner</span>
              </span>
              <div className="max-w-md">
                <h2 className="font-title text-title-md text-on-surface mb-1">
                  Sẵn sàng trích xuất hóa đơn
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Chọn ảnh hóa đơn từ thiết bị hoặc nhấn &ldquo;Quét ảnh mẫu bằng AI&rdquo; để xem trước dữ liệu trích xuất.
                </p>
              </div>
              <Button
                icon="auto_awesome"
                onClick={() => void runOcrScan(selectedFile ?? undefined)}
              >
                Bắt đầu đọc hóa đơn
              </Button>
            </div>
          )}

          {status === 'loading' && (
            <div className="py-section flex flex-col items-center text-center gap-gutter-md">
              <span className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container inline-flex items-center justify-center animate-spin">
                <span className="material-symbols-outlined text-[24px]">progress_activity</span>
              </span>
              <div>
                <h2 className="font-title text-title-md text-on-surface mb-1">
                  AI đang đọc và trích xuất thông tin hóa đơn...
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Quá trình này thường mất từ 2 đến 4 giây.
                </p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-lg border border-danger bg-danger-container/40 p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-[22px] text-danger-text mt-0.5">
                  error
                </span>
                <div>
                  <h2 className="font-title text-title-md text-on-danger-container mb-1">
                    Không thể nhận dạng rõ thông tin trên hóa đơn
                  </h2>
                  <p className="font-body text-body-sm text-on-surface">
                    {errorMessage}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Link
                  to="/transactions/new"
                  className="px-gutter-md py-2 rounded bg-primary text-on-primary text-label-md"
                >
                  Nhập giao dịch thủ công
                </Link>
                {dataMode === 'api' && (
                  <Button
                    variant="ai"
                    size="sm"
                    icon="science"
                    onClick={() => {
                      switchDataMode('sandbox');
                      void runOcrScan(selectedFile ?? undefined);
                    }}
                  >
                    Thử với OCR Sandbox
                  </Button>
                )}
              </div>
            </div>
          )}

          {status === 'success' && (
            <div>
              <header className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline mb-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-9 h-9 rounded bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  </span>
                  <div>
                    <h2 className="font-title text-title-md text-on-surface">
                      Kết quả nhận dạng OCR
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Vui lòng kiểm tra và chỉnh sửa thông tin trước khi tạo giao dịch.
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-label-md">
                  Đọc thành công
                </span>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md mb-gutter-md">
                <div className="sm:col-span-2">
                  <InputField
                    label="Tên cửa hàng"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                  />
                </div>
                <InputField
                  label="Ngày mua hàng"
                  value={receiptDateDmy}
                  onChange={(e) => setReceiptDateDmy(e.target.value)}
                  className="tabular-nums"
                />
                <InputField
                  label="Tổng tiền (VND)"
                  inputMode="numeric"
                  suffix="đ"
                  value={totalAmountText}
                  onChange={(e) => setTotalAmountText(formatAmountInput(e.target.value))}
                  className="font-semibold tabular-nums"
                />
                <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Danh mục áp dụng (kiểm tra trước khi lưu)
                  </span>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-2 text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                  >
                    {expenseCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {items.length > 0 && (
                <div className="mb-gutter-lg">
                  <h3 className="font-label text-label-md text-on-surface mb-gutter-xs">
                    Danh sách mặt hàng trích xuất
                  </h3>
                  <div className="border border-outline rounded overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-surface-container-low border-b border-outline">
                        <tr>
                          <th className="px-3 py-2 text-label-md text-on-surface-variant">
                            Tên mặt hàng
                          </th>
                          <th className="px-3 py-2 text-center text-label-md text-on-surface-variant">
                            SL
                          </th>
                          <th className="px-3 py-2 text-right text-label-md text-on-surface-variant">
                            Thành tiền
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline text-body-sm">
                        {items.map((item) => (
                          <tr key={item.id}>
                            <td className="px-3 py-2 text-on-surface">{item.name}</td>
                            <td className="px-3 py-2 text-center text-on-surface-variant tabular-nums">
                              {item.quantity}
                            </td>
                            <td className="px-3 py-2 text-right text-on-surface tabular-nums">
                              {formatCurrencyVND(item.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          <footer className="pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
            <Button
              variant="secondary"
              icon="refresh"
              onClick={() => void runOcrScan(selectedFile ?? undefined)}
              disabled={status === 'loading'}
            >
              Thử lại
            </Button>
            <div className="flex items-center gap-gutter-sm">
              <Link
                to="/transactions"
                className="px-gutter-md py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-label-lg"
              >
                Hủy
              </Link>
              <Button
                onClick={() => void handleConfirmCreateTransaction()}
                disabled={status !== 'success'}
                isLoading={isCreatingTx}
              >
                Xác nhận và tạo giao dịch
              </Button>
            </div>
          </footer>
        </section>
      </div>
    </AppLayout>
  );
};
