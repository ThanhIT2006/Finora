import type {
  AiCategorySuggestion,
  AiMonthlySummary,
  OcrReceiptResult,
  TransactionType,
} from '../types';
import { apiRequest, getDataMode } from './apiClient';
import { sandboxStore } from './sandboxStore';

export const aiService = {
  async suggestCategory(params: {
    description: string;
    amount?: number;
    type: TransactionType;
  }): Promise<AiCategorySuggestion> {
    if (getDataMode() === 'sandbox') {
      await new Promise((r) => setTimeout(r, 350));
      return sandboxStore.suggestCategory(params.description, params.type);
    }
    return apiRequest<AiCategorySuggestion>('/ai/categorize', {
      method: 'POST',
      body: params,
    });
  },

  async scanReceipt(file?: File): Promise<OcrReceiptResult> {
    if (getDataMode() === 'sandbox') {
      await new Promise((r) => setTimeout(r, 700));
      return sandboxStore.scanReceiptOCR(file);
    }
    const formData = new FormData();
    if (file) {
      formData.append('receipt', file);
    }
    return apiRequest<OcrReceiptResult>('/ai/ocr-receipt', {
      method: 'POST',
      body: formData,
      timeoutMs: 30000,
    });
  },

  async generateMonthlySummary(month: number, year: number): Promise<AiMonthlySummary> {
    if (getDataMode() === 'sandbox') {
      await new Promise((r) => setTimeout(r, 450));
      return sandboxStore.generateMonthlySummary(month, year);
    }
    return apiRequest<AiMonthlySummary>('/ai/monthly-summary', {
      method: 'POST',
      body: { month, year },
      timeoutMs: 30000,
    });
  },
};
