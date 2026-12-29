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
import { categoryService } from '../services/categoryService';
import type { Category, TransactionType } from '../types';
import { validateRequiredText } from '../utils/validation';

const ICON_OPTIONS = [
  { value: 'restaurant', label: 'Ăn uống (restaurant)' },
  { value: 'directions_car', label: 'Di chuyển (directions_car)' },
  { value: 'shopping_bag', label: 'Mua sắm (shopping_bag)' },
  { value: 'movie', label: 'Giải trí (movie)' },
  { value: 'bolt', label: 'Hóa đơn (bolt)' },
  { value: 'health_and_safety', label: 'Sức khỏe (health_and_safety)' },
  { value: 'school', label: 'Giáo dục (school)' },
  { value: 'flight', label: 'Du lịch (flight)' },
  { value: 'payments', label: 'Lương (payments)' },
  { value: 'card_giftcard', label: 'Thưởng (card_giftcard)' },
  { value: 'storefront', label: 'Kinh doanh (storefront)' },
  { value: 'trending_up', label: 'Đầu tư (trending_up)' },
  { value: 'category', label: 'Danh mục chung (category)' },
];

export const CategoriesPage: React.FC = () => {
  const { switchDataMode } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<TransactionType>('chi');

  // Quick create form
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<TransactionType>('chi');
  const [newIcon, setNewIcon] = useState('category');
  const [newError, setNewError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Edit modal
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<TransactionType>('chi');
  const [editIcon, setEditIcon] = useState('category');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: categories, isLoading, error, isNetworkError, refetch } = useAsyncData(
    () => categoryService.list(),
    [],
  );

  const chiList = useMemo(
    () => (categories ?? []).filter((c) => c.type === 'chi'),
    [categories],
  );
  const thuList = useMemo(
    () => (categories ?? []).filter((c) => c.type === 'thu'),
    [categories],
  );
  const visibleList = activeTab === 'chi' ? chiList : thuList;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateRequiredText(newName, 'Tên danh mục', 2);
    setNewError(err);
    if (err) return;

    setIsCreating(true);
    try {
      await categoryService.create({
        name: newName.trim(),
        type: newType,
        icon: newIcon,
      });
      setNewName('');
      setActiveTab(newType);
      showToast('Đã tạo danh mục mới thành công!');
      await refetch();
    } catch (errObj) {
      setNewError(errObj instanceof Error ? errObj.message : 'Không thể tạo danh mục.');
    } finally {
      setIsCreating(false);
    }
  };

  const openEdit = (cat: Category) => {
    setEditTarget(cat);
    setEditName(cat.name);
    setEditType(cat.type);
    setEditIcon(cat.icon || 'category');
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const err = validateRequiredText(editName, 'Tên danh mục', 2);
    setEditError(err);
    if (err) return;

    setIsSavingEdit(true);
    try {
      await categoryService.update(editTarget.id, {
        name: editName.trim(),
        type: editType,
        icon: editIcon,
      });
      setEditTarget(null);
      showToast('Đã cập nhật danh mục thành công!');
      await refetch();
    } catch (errObj) {
      setEditError(errObj instanceof Error ? errObj.message : 'Không thể cập nhật danh mục.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await categoryService.softDelete(deleteTarget.id);
      setDeleteTarget(null);
      showToast('Đã chuyển danh mục vào thùng rác');
      await refetch();
    } catch (errObj) {
      showToast(errObj instanceof Error ? errObj.message : 'Không thể xóa danh mục.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AppLayout
      title="Danh mục thu chi"
      extraActions={
        <Button
          size="sm"
          icon="add"
          className="lg:hidden"
          onClick={() => {
            document.getElementById('create-category-section')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Thêm
        </Button>
      }
    >
      {/* Tabs + Create CTA */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div
          className="grid grid-cols-2 sm:inline-flex rounded-md bg-surface border border-outline p-1 w-full sm:w-auto"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chi'}
            onClick={() => setActiveTab('chi')}
            className={`px-gutter-md py-2 rounded text-label-md lg:text-label-lg transition-colors duration-state-change ${
              activeTab === 'chi'
                ? 'bg-primary-container text-on-primary-container font-semibold'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Danh mục chi tiêu ({chiList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'thu'}
            onClick={() => setActiveTab('thu')}
            className={`px-gutter-md py-2 rounded text-label-md lg:text-label-lg transition-colors duration-state-change ${
              activeTab === 'thu'
                ? 'bg-primary-container text-on-primary-container font-semibold'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Danh mục thu nhập ({thuList.length})
          </button>
        </div>

        <Button
          icon="add"
          className="hidden lg:inline-flex"
          onClick={() => {
            setNewType(activeTab);
            document.getElementById('create-category-name')?.focus();
          }}
        >
          Thêm danh mục
        </Button>
      </section>

      {isLoading ? (
        <LoadingState message="Đang tải danh sách danh mục..." />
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
      ) : visibleList.length === 0 ? (
        <EmptyState
          icon="category"
          title="Chưa có danh mục nào"
          description={`Chưa có danh mục ${activeTab === 'chi' ? 'chi tiêu' : 'thu nhập'} nào. Hãy tạo danh mục mới ở biểu mẫu bên dưới.`}
        />
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
          {visibleList.map((cat) => (
            <article
              key={cat.id}
              className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm flex items-center justify-between gap-gutter-sm"
            >
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span
                  className={`w-10 h-10 rounded inline-flex items-center justify-center shrink-0 ${
                    cat.type === 'thu'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-primary-container text-on-primary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {cat.icon || 'category'}
                  </span>
                </span>
                <div className="min-w-0">
                  <h2 className="font-title text-title-md text-on-surface truncate">{cat.name}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {cat.type === 'thu' ? 'Thu nhập' : 'Chi tiêu'} • {cat.transactionCount} giao dịch
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  aria-label={`Sửa ${cat.name}`}
                  className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container"
                >
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  aria-label={`Xóa ${cat.name}`}
                  className="p-1.5 rounded text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Quick Create Category Form */}
      <section
        id="create-category-section"
        className="bg-surface border border-outline rounded-lg p-gutter-lg shadow-sm max-w-3xl"
      >
        <h2 className="font-title text-title-md text-on-surface mb-gutter-md">Tạo danh mục mới</h2>
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md items-start"
          noValidate
        >
          <div className="sm:col-span-1">
            <InputField
              id="create-category-name"
              label="Tên danh mục"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (newError) setNewError(null);
              }}
              placeholder="Ví dụ: Du lịch"
              error={newError}
            />
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Loại danh mục</span>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as TransactionType)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
            >
              <option value="chi">Chi tiêu</option>
              <option value="thu">Thu nhập</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Biểu tượng</span>
            <select
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <div className="sm:pt-5">
            <Button type="submit" isLoading={isCreating} className="w-full py-2.5">
              Lưu danh mục
            </Button>
          </div>
        </form>
      </section>

      {/* Edit Category Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Chỉnh sửa danh mục"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-gutter-md" noValidate>
          <InputField
            label="Tên danh mục"
            value={editName}
            onChange={(e) => {
              setEditName(e.target.value);
              if (editError) setEditError(null);
            }}
            error={editError}
          />
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Loại danh mục</span>
            <select
              value={editType}
              onChange={(e) => setEditType(e.target.value as TransactionType)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md"
            >
              <option value="chi">Chi tiêu</option>
              <option value="thu">Thu nhập</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Biểu tượng</span>
            <select
              value={editIcon}
              onChange={(e) => setEditIcon(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-md"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <footer className="pt-gutter-sm border-t border-outline flex justify-end gap-gutter-sm">
            <Button variant="secondary" onClick={() => setEditTarget(null)}>
              Hủy
            </Button>
            <Button type="submit" isLoading={isSavingEdit}>
              Lưu thay đổi
            </Button>
          </footer>
        </form>
      </Modal>

      {/* Soft Delete Category Confirmation with Linked-Transactions Warning */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Chuyển danh mục vào thùng rác?"
        warningNote={
          deleteTarget && deleteTarget.transactionCount > 0 ? (
            <>
              <strong>Lưu ý dữ liệu liên quan:</strong> Danh mục này đang được sử dụng bởi{' '}
              <strong>{deleteTarget.transactionCount} giao dịch</strong>. Hệ thống sẽ không tự động
              xóa các giao dịch liên quan và không tự ý chuyển sang danh mục khác.
            </>
          ) : undefined
        }
        description="Bạn có thể khôi phục danh mục này bất cứ lúc nào trong Thùng rác."
        confirmLabel="Chuyển vào thùng rác"
        tone="warning"
        icon="warning"
        isLoading={isDeleting}
      />
    </AppLayout>
  );
};
