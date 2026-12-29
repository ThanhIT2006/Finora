import type { Budget } from '../types';
import { apiRequest, getDataMode } from './apiClient';
import { sandboxStore } from './sandboxStore';

export interface BudgetInput {
  categoryId: string;
  month: number;
  year: number;
  limitAmount: number;
}

export const budgetService = {
  async list(month: number, year: number): Promise<Budget[]> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.listBudgets(month, year);
    }
    return apiRequest<Budget[]>(`/budgets?month=${month}&year=${year}`);
  },

  async upsert(input: BudgetInput): Promise<Budget> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.upsertBudget(input);
    }
    return apiRequest<Budget>('/budgets', {
      method: 'POST',
      body: input,
    });
  },

  async update(id: string, input: BudgetInput): Promise<Budget> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.updateBudget(id, input);
    }
    return apiRequest<Budget>(`/budgets/${id}`, {
      method: 'PUT',
      body: input,
    });
  },

  async softDelete(id: string): Promise<void> {
    if (getDataMode() === 'sandbox') {
      sandboxStore.softDeleteBudget(id);
      return;
    }
    await apiRequest<void>(`/budgets/${id}`, { method: 'DELETE' });
  },
};
