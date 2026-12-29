export type TransactionType = 'thu' | 'chi';

export type PaymentMethod =
  | 'Ví MoMo'
  | 'Chuyển khoản'
  | 'Tiền mặt'
  | 'Thẻ ghi nợ'
  | 'Ví ZaloPay';

export interface User {
  id: string;
  name: string;
  fullName?: string;
  email: string;
  role?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface UserPreferences {
  currency: 'VND';
  dateFormat: 'DD/MM/YYYY';
  budgetAlertThreshold: number; // default 80 (%)
  autoAiCategorySuggestion: boolean;
}

export interface AuthSession {
  user: User;
  token: string;
  preferences: UserPreferences;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  type: TransactionType;
  icon: string;
  isDefault: boolean;
  transactionCount: number;
  deletedAt?: string | null;
}

export interface Transaction {
  id: string;
  userId: string;
  categoryId: string;
  categoryName: string;
  categoryIcon?: string;
  type: TransactionType;
  amount: number;
  transactionDate: string; // ISO YYYY-MM-DD
  description: string;
  paymentMethod: PaymentMethod | string;
  receiptId?: string | null;
  createdAt: string;
  deletedAt?: string | null;
}

export type BudgetStatus = 'normal' | 'warning' | 'exceeded';

export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  categoryName: string;
  categoryIcon?: string;
  month: number; // 1..12
  year: number;
  limitAmount: number;
  spentAmount: number;
  remainingAmount: number;
  usagePercent: number;
  status: BudgetStatus;
  deletedAt?: string | null;
}

export interface ReceiptLineItem {
  id: string;
  name: string;
  quantity: number;
  amount: number;
}

export type ExtractionStatus = 'idle' | 'loading' | 'success' | 'error';

export interface OcrReceiptResult {
  receiptId: string;
  imageUrl?: string;
  merchant: string;
  receiptDate: string; // ISO YYYY-MM-DD
  totalAmount: number;
  suggestedCategoryId?: string;
  suggestedCategoryName?: string;
  items: ReceiptLineItem[];
  extractionStatus: 'success' | 'failed';
  errorMessage?: string;
}

export interface AiCategorySuggestion {
  categoryId: string;
  categoryName: string;
  confidence: number; // 0..100
  reason?: string;
}

export interface MonthlySummaryReport {
  month: number;
  year: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  savingsRate: number;
  totalBudgetLimit: number;
  totalBudgetRemaining: number;
  budgetUsagePercent: number;
  prevMonthIncome: number;
  prevMonthExpense: number;
  prevMonthBalance: number;
  incomeChangePercent: number | null;
  expenseChangePercent: number | null;
  balanceDiff: number;
  weeklyBreakdown: Array<{
    weekLabel: string;
    income: number;
    expense: number;
  }>;
  sixMonthTrend: Array<{
    monthLabel: string;
    month: number;
    year: number;
    income: number;
    expense: number;
  }>;
  categoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    color: string;
    currentAmount: number;
    prevAmount: number;
    changeAmount: number;
    changePercent: number | null;
    sharePercent: number;
  }>;
  transactionCount: number;
}

export interface AiMonthlySummary {
  month: number;
  year: number;
  hasData: boolean;
  transactionCount: number;
  totalIncome: number;
  totalExpense: number;
  topExpenseCategory?: {
    name: string;
    amount: number;
    sharePercent: number;
  } | null;
  expenseChangePercent: number | null;
  exceededBudgetCount: number;
  warningBudgetCount: number;
  sections: {
    overview: string;
    topCategories: string;
    monthComparison: string;
    budgetStatus: string;
    recommendations: string[];
  };
  generatedAt: string;
}

export type TrashEntityKind = 'giao-dich' | 'danh-muc' | 'ngan-sach';

export interface TrashItem {
  id: string;
  entityId: string;
  kind: TrashEntityKind;
  title: string;
  meta: string;
  deletedAt: string; // ISO datetime
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type DataMode = 'api' | 'sandbox';
