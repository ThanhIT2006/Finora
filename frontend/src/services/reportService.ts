import type { MonthlySummaryReport } from '../types';
import { apiRequest, getDataMode } from './apiClient';
import { sandboxStore } from './sandboxStore';

export const reportService = {
  async getMonthlyReport(month: number, year: number): Promise<MonthlySummaryReport> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.getMonthlyReport(month, year);
    }
    return apiRequest<MonthlySummaryReport>(`/reports/monthly?month=${month}&year=${year}`);
  },
};
