import type { Category, TransactionType } from '../types';
import { apiRequest, getDataMode } from './apiClient';
import { sandboxStore } from './sandboxStore';

export interface CategoryInput {
  name: string;
  type: TransactionType;
  icon: string;
}

export const categoryService = {
  async list(): Promise<Category[]> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.listCategories();
    }
    return apiRequest<Category[]>('/categories');
  },

  async create(input: CategoryInput): Promise<Category> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.createCategory(input);
    }
    return apiRequest<Category>('/categories', {
      method: 'POST',
      body: input,
    });
  },

  async update(id: string, input: CategoryInput): Promise<Category> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.updateCategory(id, input);
    }
    return apiRequest<Category>(`/categories/${id}`, {
      method: 'PUT',
      body: input,
    });
  },

  async softDelete(id: string): Promise<void> {
    if (getDataMode() === 'sandbox') {
      sandboxStore.softDeleteCategory(id);
      return;
    }
    await apiRequest<void>(`/categories/${id}`, { method: 'DELETE' });
  },
};
