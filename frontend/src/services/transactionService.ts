import type { PaginatedResult, Transaction, TransactionType } from '../types';
import { apiRequest, getDataMode } from './apiClient';
import { sandboxStore } from './sandboxStore';

export interface TransactionFilterParams {
  month?: number;
  year?: number;
  search?: string;
  type?: 'all' | TransactionType;
  categoryId?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageSize?: number;
}

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  categoryId: string;
  transactionDate: string; // YYYY-MM-DD
  description: string;
  paymentMethod: string;
  receiptId?: string | null;
}

export const transactionService = {
  async list(params: TransactionFilterParams = {}): Promise<PaginatedResult<Transaction>> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.listTransactions(params);
    }
    const query = new URLSearchParams();
    if (params.month) query.set('month', String(params.month));
    if (params.year) query.set('year', String(params.year));
    if (params.search) query.set('search', params.search);
    if (params.type && params.type !== 'all') query.set('type', params.type);
    if (params.categoryId) query.set('categoryId', params.categoryId);
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return apiRequest<PaginatedResult<Transaction>>(`/transactions${qs ? `?${qs}` : ''}`);
  },

  async getById(id: string): Promise<Transaction> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.getTransactionById(id);
    }
    return apiRequest<Transaction>(`/transactions/${id}`);
  },

  async create(input: TransactionInput): Promise<Transaction> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.createTransaction(input);
    }
    return apiRequest<Transaction>('/transactions', {
      method: 'POST',
      body: input,
    });
  },

  async update(id: string, input: TransactionInput): Promise<Transaction> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.updateTransaction(id, input);
    }
    return apiRequest<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: input,
    });
  },

  async softDelete(id: string): Promise<void> {
    if (getDataMode() === 'sandbox') {
      sandboxStore.softDeleteTransaction(id);
      return;
    }
    await apiRequest<void>(`/transactions/${id}`, { method: 'DELETE' });
  },
};
