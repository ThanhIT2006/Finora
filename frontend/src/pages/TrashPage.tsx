import React, { useState } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { DataTable, type TableColumn } from '../components/common/DataTable';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { trashService } from '../services/trashService';
import type { TrashEntityKind, TrashItem } from '../types';
import { formatDateDMY, formatDateTimeDMY } from '../utils/format';

const KIND_BADGE_MAP: Record<TrashEntityKind, { label: string; badgeClass: string }> = {
  'giao-dich': {
    label: 'Giao dịch',
    badgeClass: 'bg-primary-container text-on-primary-container',
  },
  'danh-muc': {
    label: 'Danh mục',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
  },
  'ngan-sach': {
    label: 'Ngân sách',
    badgeClass: 'bg-surface-container text-on-surface',
  },
};

export const TrashPage: React.FC = () => {
  const { switchDataMode } = useAuth();
  const { showToast } = useToast();

  const [kindFilter, setKindFilter] = useState<'all' | TrashEntityKind>('all');
  const [search, setSearch] = useState('');
  const [daysFilter, setDaysFilter] = useState<'all' | '7d' | '30d'>('all');

  const [restoreTarget, setRestoreTarget] = useState<TrashItem | 'ALL' | null>(null);
  const [hardDeleteTarget, setHardDeleteTarget] = useState<TrashItem | 'ALL' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: items, isLoading, error, isNetworkError, refetch } = useAsyncData(
    () => trashService.list({ kind: kindFilter, search, days: daysFilter }),
    [kindFilter, search, daysFilter],
  );

  const list = items ?? [];

  const handleConfirmRestore = async () => {
    if (!restoreTarget) return;
    setIsProcessing(true);
    try {
      if (restoreTarget === 'ALL') {
        await trashService.restoreAll();
        showToast('Đã khôi phục toàn bộ dữ liệu trong thùng rác!');
      } else {
        await trashService.restore(restoreTarget.kind, restoreTarget.entityId);
        showToast(`Đã khôi phục "${restoreTarget.title}" thành công!`);
      }
      setRestoreTarget(null);
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể khôi phục dữ liệu.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmHardDelete = async () => {
    if (!hardDeleteTarget) return;
    setIsProcessing(true);
    try {
      if (hardDeleteTarget === 'ALL') {
        await trashService.hardDeleteAll();
        showToast('Đã xóa vĩnh viễn toàn bộ dữ liệu khỏi hệ thống');
      } else {
        await trashService.hardDelete(hardDeleteTarget.kind, hardDeleteTarget.entityId);
        showToast('Đã xóa vĩnh viễn dữ liệu khỏi hệ thống');
      }
      setHardDeleteTarget(null);
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xóa vĩnh viễn.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const columns: TableColumn<TrashItem>[] = [
    {
      key: 'title',
      header: 'Tên / Nội dung',
      render: (item) => (
        <span className="font-body text-body-md text-on-surface font-medium">{item.title}</span>
      ),
    },
    {
      key: 'kind',
      header: 'Loại dữ liệu',
      render: (item) => {
        const meta = KIND_BADGE_MAP[item.kind];
        return (
          <span className={`inline-flex px-2.5 py-1 rounded-full text-label-md ${meta.badgeClass}`}>
            {meta.label}
          </span>
        );
      },
    },
    {
      key: 'meta',
      header: 'Thông tin liên quan',
      render: (item) => (
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {item.meta}
        </span>
      ),
    },
    {
      key: 'deletedAt',
      header: 'Ngày xóa',
      render: (item) => (
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {formatDateTimeDMY(item.deletedAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setRestoreTarget(item)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-outline-variant bg-surface text-primary hover:bg-primary-container text-label-md"
          >
            <span className="material-symbols-outlined text-[16px]">restore</span>
            <span>Khôi phục</span>
          </button>
          <button
            type="button"
            onClick={() => setHardDeleteTarget(item)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-danger-container text-on-danger-container hover:bg-danger hover:text-on-primary text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]">delete_forever</span>
            <span>Xóa vĩnh viễn</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <AppLayout
      title="Thùng rác"
      backTo="/"
      backLabel="Quay lại tổng quan"
      extraActions={
        list.length > 0 ? (
          <button
            type="button"
            onClick={() => setHardDeleteTarget('ALL')}
            className="lg:hidden px-2.5 py-1.5 rounded bg-danger-text text-on-primary text-label-md font-semibold"
          >
            Xóa tất cả
          </button>
        ) : null
      }
    >
      {/* Header Description & Bulk Actions */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-title text-title-md text-on-surface hidden lg:block">
            Quản lý và khôi phục dữ liệu đã xóa
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Dữ liệu xóa mềm được lưu tạm tại đây. Thao tác xóa vĩnh viễn sẽ không thể khôi phục.
          </p>
        </div>

        <div className="hidden lg:flex flex-wrap items-center gap-gutter-sm">
          <Button
            variant="secondary"
            icon="restore_from_trash"
            disabled={list.length === 0}
            onClick={() => setRestoreTarget('ALL')}
          >
            Khôi phục tất cả
          </Button>
          <button
            type="button"
            disabled={list.length === 0}
            onClick={() => setHardDeleteTarget('ALL')}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded bg-danger-text text-on-primary hover:opacity-90 disabled:opacity-50 disabled:pointer-events-none text-label-lg"
          >
            <span className="material-symbols-outlined text-[18px]">delete_forever</span>
            <span>Xóa tất cả vĩnh viễn</span>
          </button>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm flex flex-wrap items-center gap-gutter-sm">
        <div className="relative flex items-center flex-1 min-w-[200px] sm:flex-initial">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 pointer-events-none">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc nội dung..."
            className="w-full sm:w-64 rounded border border-outline-variant bg-surface pl-9 pr-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none"
          />
        </div>

        <div
          className="grid grid-cols-4 sm:inline-flex rounded bg-surface-container p-1 w-full sm:w-auto"
          role="group"
          aria-label="Lọc loại dữ liệu"
        >
          {(
            [
              { key: 'all', label: 'Tất cả' },
              { key: 'giao-dich', label: 'Giao dịch' },
              { key: 'danh-muc', label: 'Danh mục' },
              { key: 'ngan-sach', label: 'Ngân sách' },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setKindFilter(f.key)}
              className={`px-2 sm:px-3 py-1 rounded text-label-md sm:text-body-sm transition-colors duration-state-change ${
                kindFilter === f.key
                  ? 'bg-surface text-on-surface font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Lọc thời gian xóa"
          value={daysFilter}
          onChange={(e) => setDaysFilter(e.target.value as 'all' | '7d' | '30d')}
          className="rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
        >
          <option value="all">Mọi thời điểm</option>
          <option value="7d">7 ngày gần nhất</option>
          <option value="30d">30 ngày gần nhất</option>
        </select>
      </section>

      {isLoading ? (
        <LoadingState message="Đang tải dữ liệu thùng rác..." />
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
      ) : list.length === 0 ? (
        <EmptyState
          icon="delete_outline"
          title="Thùng rác đang trống"
          description="Chưa có giao dịch, danh mục hoặc ngân sách nào bị xóa mềm. Các dữ liệu bạn chuyển vào thùng rác sẽ xuất hiện tại đây."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block">
            <DataTable columns={columns} data={list} rowKey={(item) => item.id} />
          </div>

          {/* Mobile Card List (Screen 24) */}
          <section className="md:hidden flex flex-col gap-gutter-sm">
            {list.map((item) => {
              const meta = KIND_BADGE_MAP[item.kind];
              return (
                <article
                  key={item.id}
                  className="bg-surface border border-outline rounded-lg p-gutter-md shadow-sm flex flex-col gap-2"
                >
                  <div>
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-label-md mb-1 ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <h2 className="text-body-md font-semibold text-on-surface">{item.title}</h2>
                    <p className="text-body-sm text-on-surface-variant tabular-nums">
                      {item.meta} • Xóa: {formatDateDMY(item.deletedAt)}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline">
                    <button
                      type="button"
                      onClick={() => setRestoreTarget(item)}
                      className="py-2 rounded border border-outline-variant text-primary font-semibold text-label-md"
                    >
                      Khôi phục
                    </button>
                    <button
                      type="button"
                      onClick={() => setHardDeleteTarget(item)}
                      className="py-2 rounded bg-danger-container text-on-danger-container font-semibold text-label-md"
                    >
                      Xóa vĩnh viễn
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      {/* Restore Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(restoreTarget)}
        onClose={() => setRestoreTarget(null)}
        onConfirm={handleConfirmRestore}
        title={restoreTarget === 'ALL' ? 'Khôi phục toàn bộ dữ liệu?' : 'Khôi phục dữ liệu?'}
        description={
          restoreTarget === 'ALL'
            ? `Khôi phục toàn bộ ${list.length} dữ liệu trong thùng rác về danh sách hoạt động?`
            : `Khôi phục "${restoreTarget?.title ?? ''}" về danh sách hoạt động ban đầu?`
        }
        confirmLabel="Khôi phục"
        tone="primary"
        icon="restore_from_trash"
        isLoading={isProcessing}
      />

      {/* Hard Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(hardDeleteTarget)}
        onClose={() => setHardDeleteTarget(null)}
        onConfirm={handleConfirmHardDelete}
        title={
          hardDeleteTarget === 'ALL'
            ? `Xóa tất cả ${list.length} mục vĩnh viễn?`
            : 'Xóa vĩnh viễn dữ liệu?'
        }
        description={
          hardDeleteTarget === 'ALL'
            ? `Toàn bộ ${list.length} dữ liệu trong thùng rác sẽ bị xóa vĩnh viễn khỏi hệ thống và không thể khôi phục. Bạn có chắc chắn muốn tiếp tục?`
            : `Dữ liệu "${hardDeleteTarget?.title ?? ''}" sẽ bị xóa vĩnh viễn khỏi hệ thống và không thể khôi phục. Bạn có chắc chắn muốn tiếp tục?`
        }
        confirmLabel="Xóa vĩnh viễn"
        tone="danger"
        icon="warning"
        isLoading={isProcessing}
      />
    </AppLayout>
  );
};
