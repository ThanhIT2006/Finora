import type { TrashEntityKind, TrashItem } from '../types';
import { apiRequest, getDataMode } from './apiClient';
import { sandboxStore } from './sandboxStore';

export interface TrashFilterParams {
  kind?: 'all' | TrashEntityKind;
  search?: string;
  days?: 'all' | '7d' | '30d';
}

export const trashService = {
  async list(params: TrashFilterParams = {}): Promise<TrashItem[]> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.listTrashItems(params);
    }
    const query = new URLSearchParams();
    if (params.kind && params.kind !== 'all') query.set('kind', params.kind);
    if (params.search) query.set('search', params.search);
    if (params.days && params.days !== 'all') query.set('days', params.days);
    const qs = query.toString();
    return apiRequest<TrashItem[]>(`/trash${qs ? `?${qs}` : ''}`);
  },

  async restore(kind: TrashEntityKind, entityId: string): Promise<void> {
    if (getDataMode() === 'sandbox') {
      sandboxStore.restoreTrashItem(kind, entityId);
      return;
    }
    await apiRequest<void>(`/trash/restore`, {
      method: 'POST',
      body: { kind, entityId },
    });
  },

  async restoreAll(): Promise<void> {
    if (getDataMode() === 'sandbox') {
      sandboxStore.restoreAllTrash();
      return;
    }
    await apiRequest<void>('/trash/restore-all', { method: 'POST' });
  },

  async hardDelete(kind: TrashEntityKind, entityId: string): Promise<void> {
    if (getDataMode() === 'sandbox') {
      sandboxStore.hardDeleteTrashItem(kind, entityId);
      return;
    }
    await apiRequest<void>(`/trash/hard-delete`, {
      method: 'DELETE',
      body: { kind, entityId },
    });
  },

  async hardDeleteAll(): Promise<void> {
    if (getDataMode() === 'sandbox') {
      sandboxStore.hardDeleteAllTrash();
      return;
    }
    await apiRequest<void>('/trash/hard-delete-all', { method: 'DELETE' });
  },
};
