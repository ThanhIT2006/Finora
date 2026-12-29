import type {
  AiCategorySuggestion,
  AiMonthlySummary,
  AuthSession,
  Budget,
  BudgetStatus,
  Category,
  MonthlySummaryReport,
  OcrReceiptResult,
  PaginatedResult,
  Transaction,
  TransactionType,
  TrashEntityKind,
  TrashItem,
  UserPreferences,
} from '../types';
import { formatCurrencyVND, formatDateDMY } from '../utils/format';
import avatarMinhAnh from '../assets/images/avatar_minh_anh.jpg';
import receiptSample from '../assets/images/receipt_sample.jpg';

const SANDBOX_DB_KEY = 'finora_sandbox_db_v1';

interface SandboxDb {
  session: AuthSession;
  categories: Category[];
  transactions: Transaction[];
  budgets: Array<{
    id: string;
    userId: string;
    categoryId: string;
    month: number;
    year: number;
    limitAmount: number;
    deletedAt: string | null;
  }>;
}

const DEFAULT_USER_ID = 'user-minhanh';

function createSeedDb(): SandboxDb {
  const categories: Category[] = [
    { id: 'cat-an-uong', userId: DEFAULT_USER_ID, name: 'Ăn uống', type: 'chi', icon: 'restaurant', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-di-chuyen', userId: DEFAULT_USER_ID, name: 'Di chuyển', type: 'chi', icon: 'directions_car', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-mua-sam', userId: DEFAULT_USER_ID, name: 'Mua sắm', type: 'chi', icon: 'shopping_bag', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-giai-tri', userId: DEFAULT_USER_ID, name: 'Giải trí', type: 'chi', icon: 'movie', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-hoa-don', userId: DEFAULT_USER_ID, name: 'Hóa đơn', type: 'chi', icon: 'bolt', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-suc-khoe', userId: DEFAULT_USER_ID, name: 'Sức khỏe', type: 'chi', icon: 'health_and_safety', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-giao-duc', userId: DEFAULT_USER_ID, name: 'Giáo dục', type: 'chi', icon: 'school', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-chi-khac', userId: DEFAULT_USER_ID, name: 'Khác', type: 'chi', icon: 'more_horiz', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-luong', userId: DEFAULT_USER_ID, name: 'Lương', type: 'thu', icon: 'payments', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-thuong', userId: DEFAULT_USER_ID, name: 'Thưởng', type: 'thu', icon: 'card_giftcard', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-kinh-doanh', userId: DEFAULT_USER_ID, name: 'Kinh doanh', type: 'thu', icon: 'storefront', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-dau-tu', userId: DEFAULT_USER_ID, name: 'Đầu tư', type: 'thu', icon: 'trending_up', isDefault: true, transactionCount: 0, deletedAt: null },
    { id: 'cat-thu-khac', userId: DEFAULT_USER_ID, name: 'Thu nhập khác', type: 'thu', icon: 'attach_money', isDefault: true, transactionCount: 0, deletedAt: null },
    // Soft-deleted sample category for Trash screen
    { id: 'cat-du-lich-trash', userId: DEFAULT_USER_ID, name: 'Du lịch cuối tuần', type: 'chi', icon: 'flight', isDefault: false, transactionCount: 2, deletedAt: '2026-12-11T14:20:00.000Z' },
  ];

  const transactions: Transaction[] = [
    { id: 'tx-101', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', categoryName: 'Ăn uống', categoryIcon: 'restaurant', type: 'chi', amount: 115000, transactionDate: '2026-12-14', description: 'Cơm trưa văn phòng & cà phê Highlands', paymentMethod: 'Ví MoMo', createdAt: '2026-12-14T12:15:00Z', deletedAt: null },
    { id: 'tx-102', userId: DEFAULT_USER_ID, categoryId: 'cat-di-chuyen', categoryName: 'Di chuyển', categoryIcon: 'directions_car', type: 'chi', amount: 95000, transactionDate: '2026-12-12', description: 'Đổ xăng xe máy Petrolimex', paymentMethod: 'Tiền mặt', createdAt: '2026-12-12T18:05:00Z', deletedAt: null },
    { id: 'tx-103', userId: DEFAULT_USER_ID, categoryId: 'cat-luong', categoryName: 'Lương', categoryIcon: 'payments', type: 'thu', amount: 20000000, transactionDate: '2026-12-10', description: 'Lương tháng 12/2026 — Công ty TechViệt', paymentMethod: 'Chuyển khoản', createdAt: '2026-12-10T09:00:00Z', deletedAt: null },
    { id: 'tx-104', userId: DEFAULT_USER_ID, categoryId: 'cat-hoa-don', categoryName: 'Hóa đơn', categoryIcon: 'bolt', type: 'chi', amount: 1450000, transactionDate: '2026-12-08', description: 'Tiền điện & internet căn hộ', paymentMethod: 'Thẻ ghi nợ', createdAt: '2026-12-08T10:30:00Z', deletedAt: null },
    { id: 'tx-105', userId: DEFAULT_USER_ID, categoryId: 'cat-mua-sam', categoryName: 'Mua sắm', categoryIcon: 'shopping_bag', type: 'chi', amount: 680000, transactionDate: '2026-12-06', description: 'Siêu thị Co.opmart Nguyễn Đình Chiểu', paymentMethod: 'Ví ZaloPay', createdAt: '2026-12-06T17:45:00Z', deletedAt: null },
    { id: 'tx-106', userId: DEFAULT_USER_ID, categoryId: 'cat-thuong', categoryName: 'Thưởng', categoryIcon: 'card_giftcard', type: 'thu', amount: 3500000, transactionDate: '2026-12-03', description: 'Thưởng dự án thiết kế UI cuối năm', paymentMethod: 'Chuyển khoản', createdAt: '2026-12-03T15:00:00Z', deletedAt: null },
    { id: 'tx-107', userId: DEFAULT_USER_ID, categoryId: 'cat-kinh-doanh', categoryName: 'Kinh doanh', categoryIcon: 'storefront', type: 'thu', amount: 1500000, transactionDate: '2026-12-15', description: 'Thiết kế bộ nhận diện thương hiệu freelance', paymentMethod: 'Chuyển khoản', createdAt: '2026-12-15T11:20:00Z', deletedAt: null },
    { id: 'tx-108', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', categoryName: 'Ăn uống', categoryIcon: 'restaurant', type: 'chi', amount: 4385000, transactionDate: '2026-12-16', description: 'Đi chợ tuần & ăn tối gia đình tháng 12', paymentMethod: 'Ví MoMo', createdAt: '2026-12-16T19:40:00Z', deletedAt: null },
    { id: 'tx-109', userId: DEFAULT_USER_ID, categoryId: 'cat-hoa-don', categoryName: 'Hóa đơn', categoryIcon: 'bolt', type: 'chi', amount: 1750000, transactionDate: '2026-12-05', description: 'Phí quản lý chung cư & tiền nước', paymentMethod: 'Chuyển khoản', createdAt: '2026-12-05T08:15:00Z', deletedAt: null },
    { id: 'tx-110', userId: DEFAULT_USER_ID, categoryId: 'cat-mua-sam', categoryName: 'Mua sắm', categoryIcon: 'shopping_bag', type: 'chi', amount: 1720000, transactionDate: '2026-12-19', description: 'Mua áo khoác mùa đông & đồ gia dụng', paymentMethod: 'Thẻ ghi nợ', createdAt: '2026-12-19T16:10:00Z', deletedAt: null },
    { id: 'tx-111', userId: DEFAULT_USER_ID, categoryId: 'cat-di-chuyen', categoryName: 'Di chuyển', categoryIcon: 'directions_car', type: 'chi', amount: 1005000, transactionDate: '2026-12-20', description: 'Vé xe liên tỉnh & bảo dưỡng xe máy', paymentMethod: 'Ví MoMo', createdAt: '2026-12-20T14:00:00Z', deletedAt: null },
    { id: 'tx-112', userId: DEFAULT_USER_ID, categoryId: 'cat-giai-tri', categoryName: 'Giải trí', categoryIcon: 'movie', type: 'chi', amount: 800000, transactionDate: '2026-12-21', description: 'Xem phim CGV & đăng ký gói nghe nhạc', paymentMethod: 'Ví ZaloPay', createdAt: '2026-12-21T20:10:00Z', deletedAt: null },
    { id: 'tx-113', userId: DEFAULT_USER_ID, categoryId: 'cat-suc-khoe', categoryName: 'Sức khỏe', categoryIcon: 'health_and_safety', type: 'chi', amount: 500000, transactionDate: '2026-12-22', description: 'Khám sức khỏe định kỳ & vitamin', paymentMethod: 'Tiền mặt', createdAt: '2026-12-22T09:40:00Z', deletedAt: null },
    // Tháng 11/2026 để so sánh
    { id: 'tx-201', userId: DEFAULT_USER_ID, categoryId: 'cat-luong', categoryName: 'Lương', categoryIcon: 'payments', type: 'thu', amount: 20000000, transactionDate: '2026-11-10', description: 'Lương tháng 11/2026 — Công ty TechViệt', paymentMethod: 'Chuyển khoản', createdAt: '2026-11-10T09:00:00Z', deletedAt: null },
    { id: 'tx-202', userId: DEFAULT_USER_ID, categoryId: 'cat-kinh-doanh', categoryName: 'Kinh doanh', categoryIcon: 'storefront', type: 'thu', amount: 3000000, transactionDate: '2026-11-18', description: 'Tư vấn giao diện ứng dụng', paymentMethod: 'Chuyển khoản', createdAt: '2026-11-18T11:00:00Z', deletedAt: null },
    { id: 'tx-203', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', categoryName: 'Ăn uống', categoryIcon: 'restaurant', type: 'chi', amount: 4200000, transactionDate: '2026-11-15', description: 'Chi tiêu ăn uống tháng 11', paymentMethod: 'Ví MoMo', createdAt: '2026-11-15T12:00:00Z', deletedAt: null },
    { id: 'tx-204', userId: DEFAULT_USER_ID, categoryId: 'cat-hoa-don', categoryName: 'Hóa đơn', categoryIcon: 'bolt', type: 'chi', amount: 3250000, transactionDate: '2026-11-08', description: 'Tiền điện, nước, internet & phí căn hộ T11', paymentMethod: 'Chuyển khoản', createdAt: '2026-11-08T10:00:00Z', deletedAt: null },
    { id: 'tx-205', userId: DEFAULT_USER_ID, categoryId: 'cat-mua-sam', categoryName: 'Mua sắm', categoryIcon: 'shopping_bag', type: 'chi', amount: 1900000, transactionDate: '2026-11-11', description: 'Mua sắm đồ dùng cá nhân 11/11', paymentMethod: 'Thẻ ghi nợ', createdAt: '2026-11-11T21:00:00Z', deletedAt: null },
    { id: 'tx-206', userId: DEFAULT_USER_ID, categoryId: 'cat-di-chuyen', categoryName: 'Di chuyển', categoryIcon: 'directions_car', type: 'chi', amount: 1250000, transactionDate: '2026-11-19', description: 'Xăng xe & Grab tháng 11', paymentMethod: 'Ví MoMo', createdAt: '2026-11-19T17:00:00Z', deletedAt: null },
    { id: 'tx-207', userId: DEFAULT_USER_ID, categoryId: 'cat-giai-tri', categoryName: 'Giải trí', categoryIcon: 'movie', type: 'chi', amount: 900000, transactionDate: '2026-11-23', description: 'Giải trí cuối tuần tháng 11', paymentMethod: 'Ví ZaloPay', createdAt: '2026-11-23T19:00:00Z', deletedAt: null },
    { id: 'tx-208', userId: DEFAULT_USER_ID, categoryId: 'cat-suc-khoe', categoryName: 'Sức khỏe', categoryIcon: 'health_and_safety', type: 'chi', amount: 500000, transactionDate: '2026-11-26', description: 'Mua thuốc và thực phẩm chức năng', paymentMethod: 'Tiền mặt', createdAt: '2026-11-26T10:30:00Z', deletedAt: null },
    // Các tháng 07..10/2026 phục vụ biểu đồ 6 tháng
    { id: 'tx-301', userId: DEFAULT_USER_ID, categoryId: 'cat-luong', categoryName: 'Lương', categoryIcon: 'payments', type: 'thu', amount: 22000000, transactionDate: '2026-10-10', description: 'Lương tháng 10/2026', paymentMethod: 'Chuyển khoản', createdAt: '2026-10-10T09:00:00Z', deletedAt: null },
    { id: 'tx-302', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', categoryName: 'Ăn uống', categoryIcon: 'restaurant', type: 'chi', amount: 13000000, transactionDate: '2026-10-20', description: 'Tổng hợp chi tiêu tháng 10/2026', paymentMethod: 'Ví MoMo', createdAt: '2026-10-20T18:00:00Z', deletedAt: null },
    { id: 'tx-303', userId: DEFAULT_USER_ID, categoryId: 'cat-luong', categoryName: 'Lương', categoryIcon: 'payments', type: 'thu', amount: 21000000, transactionDate: '2026-09-10', description: 'Lương tháng 09/2026', paymentMethod: 'Chuyển khoản', createdAt: '2026-09-10T09:00:00Z', deletedAt: null },
    { id: 'tx-304', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', categoryName: 'Ăn uống', categoryIcon: 'restaurant', type: 'chi', amount: 14100000, transactionDate: '2026-09-22', description: 'Tổng hợp chi tiêu tháng 09/2026', paymentMethod: 'Chuyển khoản', createdAt: '2026-09-22T18:00:00Z', deletedAt: null },
    { id: 'tx-305', userId: DEFAULT_USER_ID, categoryId: 'cat-luong', categoryName: 'Lương', categoryIcon: 'payments', type: 'thu', amount: 23500000, transactionDate: '2026-08-10', description: 'Lương & thưởng tháng 08/2026', paymentMethod: 'Chuyển khoản', createdAt: '2026-08-10T09:00:00Z', deletedAt: null },
    { id: 'tx-306', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', categoryName: 'Ăn uống', categoryIcon: 'restaurant', type: 'chi', amount: 12300000, transactionDate: '2026-08-21', description: 'Tổng hợp chi tiêu tháng 08/2026', paymentMethod: 'Ví MoMo', createdAt: '2026-08-21T18:00:00Z', deletedAt: null },
    { id: 'tx-307', userId: DEFAULT_USER_ID, categoryId: 'cat-luong', categoryName: 'Lương', categoryIcon: 'payments', type: 'thu', amount: 21500000, transactionDate: '2026-07-10', description: 'Lương tháng 07/2026', paymentMethod: 'Chuyển khoản', createdAt: '2026-07-10T09:00:00Z', deletedAt: null },
    { id: 'tx-308', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', categoryName: 'Ăn uống', categoryIcon: 'restaurant', type: 'chi', amount: 11800000, transactionDate: '2026-07-19', description: 'Tổng hợp chi tiêu tháng 07/2026', paymentMethod: 'Tiền mặt', createdAt: '2026-07-19T18:00:00Z', deletedAt: null },
    // Soft-deleted sample transactions for Trash screen
    { id: 'tx-trash-1', userId: DEFAULT_USER_ID, categoryId: 'cat-di-chuyen', categoryName: 'Di chuyển', categoryIcon: 'directions_car', type: 'chi', amount: 85000, transactionDate: '2026-12-13', description: 'Đặt xe Grab đi gặp khách hàng', paymentMethod: 'Ví MoMo', createdAt: '2026-12-13T16:00:00Z', deletedAt: '2026-12-13T17:15:00.000Z' },
  ];

  const budgets: SandboxDb['budgets'] = [
    { id: 'bgt-1', userId: DEFAULT_USER_ID, categoryId: 'cat-an-uong', month: 12, year: 2026, limitAmount: 6000000, deletedAt: null },
    { id: 'bgt-2', userId: DEFAULT_USER_ID, categoryId: 'cat-hoa-don', month: 12, year: 2026, limitAmount: 3500000, deletedAt: null },
    { id: 'bgt-3', userId: DEFAULT_USER_ID, categoryId: 'cat-mua-sam', month: 12, year: 2026, limitAmount: 2000000, deletedAt: null },
    { id: 'bgt-4', userId: DEFAULT_USER_ID, categoryId: 'cat-di-chuyen', month: 12, year: 2026, limitAmount: 2000000, deletedAt: null },
    { id: 'bgt-5', userId: DEFAULT_USER_ID, categoryId: 'cat-giai-tri', month: 12, year: 2026, limitAmount: 1500000, deletedAt: null },
    { id: 'bgt-6', userId: DEFAULT_USER_ID, categoryId: 'cat-suc-khoe', month: 12, year: 2026, limitAmount: 2000000, deletedAt: null },
    { id: 'bgt-7', userId: DEFAULT_USER_ID, categoryId: 'cat-giao-duc', month: 12, year: 2026, limitAmount: 3000000, deletedAt: null },
    // Soft-deleted sample budget
    { id: 'bgt-trash-1', userId: DEFAULT_USER_ID, categoryId: 'cat-giao-duc', month: 11, year: 2026, limitAmount: 2000000, deletedAt: '2026-12-05T09:45:00.000Z' },
  ];

  return {
    session: {
      user: {
        id: DEFAULT_USER_ID,
        name: 'Nguyễn Minh Anh',
        email: 'minhanh.nguyen@gmail.com',
        avatarUrl: avatarMinhAnh,
        createdAt: '2026-12-01T00:00:00Z',
      },
      token: 'sandbox-local-session-token',
      preferences: {
        currency: 'VND',
        dateFormat: 'DD/MM/YYYY',
        budgetAlertThreshold: 80,
        autoAiCategorySuggestion: true,
      },
    },
    categories,
    transactions,
    budgets,
  };
}

function loadDb(): SandboxDb {
  try {
    const raw = localStorage.getItem(SANDBOX_DB_KEY);
    if (!raw) {
      const seeded = createSeedDb();
      localStorage.setItem(SANDBOX_DB_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as SandboxDb;
  } catch {
    const seeded = createSeedDb();
    localStorage.setItem(SANDBOX_DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function saveDb(db: SandboxDb): void {
  localStorage.setItem(SANDBOX_DB_KEY, JSON.stringify(db));
}

function computeBudgetItem(
  rawBudget: SandboxDb['budgets'][number],
  db: SandboxDb,
): Budget {
  const cat = db.categories.find((c) => c.id === rawBudget.categoryId);
  const threshold = db.session.preferences.budgetAlertThreshold || 80;
  const spent = db.transactions
    .filter((tx) => {
      if (tx.deletedAt || tx.type !== 'chi' || tx.categoryId !== rawBudget.categoryId) return false;
      const [y, m] = tx.transactionDate.split('-').map(Number);
      return m === rawBudget.month && y === rawBudget.year;
    })
    .reduce((sum, tx) => sum + tx.amount, 0);

  const usagePercent = rawBudget.limitAmount > 0 ? Math.round((spent / rawBudget.limitAmount) * 100) : 0;
  let status: BudgetStatus = 'normal';
  if (usagePercent > 100) status = 'exceeded';
  else if (usagePercent >= threshold) status = 'warning';

  return {
    id: rawBudget.id,
    userId: rawBudget.userId,
    categoryId: rawBudget.categoryId,
    categoryName: cat?.name ?? 'Danh mục đã xóa',
    categoryIcon: cat?.icon ?? 'category',
    month: rawBudget.month,
    year: rawBudget.year,
    limitAmount: rawBudget.limitAmount,
    spentAmount: spent,
    remainingAmount: rawBudget.limitAmount - spent,
    usagePercent,
    status,
    deletedAt: rawBudget.deletedAt,
  };
}

const CHART_PALETTE = ['#123D36', '#16A085', '#F59E0B', '#CBD5D0', '#5A6B63', '#15803D'];

export const sandboxStore = {
  resetDemoData(): void {
    const seeded = createSeedDb();
    saveDb(seeded);
  },

  login(email: string): AuthSession {
    const db = loadDb();
    if (email && email.toLowerCase() !== db.session.user.email.toLowerCase()) {
      db.session.user.email = email.trim();
      saveDb(db);
    }
    return db.session;
  },

  register(name: string, email: string): AuthSession {
    const db = loadDb();
    db.session.user = {
      ...db.session.user,
      name: name.trim(),
      email: email.trim(),
    };
    saveDb(db);
    return db.session;
  },

  getSession(): AuthSession {
    return loadDb().session;
  },

  updateProfile(data: { name: string; email: string; avatarUrl?: string }): AuthSession {
    const db = loadDb();
    db.session.user = {
      ...db.session.user,
      name: data.name.trim(),
      email: data.email.trim(),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
    };
    saveDb(db);
    return db.session;
  },

  updatePreferences(prefs: Partial<UserPreferences>): AuthSession {
    const db = loadDb();
    db.session.preferences = { ...db.session.preferences, ...prefs };
    saveDb(db);
    return db.session;
  },

  listCategories(): Category[] {
    const db = loadDb();
    return db.categories
      .filter((c) => !c.deletedAt)
      .map((cat) => ({
        ...cat,
        transactionCount: db.transactions.filter((t) => !t.deletedAt && t.categoryId === cat.id).length,
      }));
  },

  createCategory(input: { name: string; type: TransactionType; icon: string }): Category {
    const db = loadDb();
    const trimmed = input.name.trim();
    const duplicate = db.categories.find(
      (c) => !c.deletedAt && c.type === input.type && c.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (duplicate) {
      throw new Error(`Danh mục "${trimmed}" đã tồn tại.`);
    }
    const created: Category = {
      id: `cat-${Date.now()}`,
      userId: db.session.user.id,
      name: trimmed,
      type: input.type,
      icon: input.icon || 'category',
      isDefault: false,
      transactionCount: 0,
      deletedAt: null,
    };
    db.categories.push(created);
    saveDb(db);
    return created;
  },

  updateCategory(id: string, input: { name: string; type: TransactionType; icon: string }): Category {
    const db = loadDb();
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Không tìm thấy danh mục.');
    db.categories[idx] = {
      ...db.categories[idx],
      name: input.name.trim(),
      type: input.type,
      icon: input.icon,
    };
    db.transactions.forEach((tx) => {
      if (tx.categoryId === id) {
        tx.categoryName = input.name.trim();
        tx.categoryIcon = input.icon;
      }
    });
    saveDb(db);
    return db.categories[idx];
  },

  softDeleteCategory(id: string): void {
    const db = loadDb();
    const cat = db.categories.find((c) => c.id === id);
    if (!cat) throw new Error('Không tìm thấy danh mục.');
    cat.deletedAt = new Date().toISOString();
    saveDb(db);
  },

  listTransactions(params: {
    month?: number;
    year?: number;
    search?: string;
    type?: 'all' | TransactionType;
    categoryId?: string;
    fromDate?: string;
    toDate?: string;
    page?: number;
    pageSize?: number;
  }): PaginatedResult<Transaction> {
    const db = loadDb();
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 6;

    const filtered = db.transactions
      .filter((tx) => {
        if (tx.deletedAt) return false;
        if (params.month && params.year && !params.fromDate && !params.toDate) {
          const [y, m] = tx.transactionDate.split('-').map(Number);
          if (m !== params.month || y !== params.year) return false;
        }
        if (params.type && params.type !== 'all' && tx.type !== params.type) return false;
        if (params.categoryId && tx.categoryId !== params.categoryId) return false;
        if (params.fromDate && tx.transactionDate < params.fromDate) return false;
        if (params.toDate && tx.transactionDate > params.toDate) return false;
        if (params.search?.trim()) {
          const q = params.search.trim().toLowerCase();
          const matchDesc = tx.description.toLowerCase().includes(q);
          const matchCat = tx.categoryName.toLowerCase().includes(q);
          if (!matchDesc && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate) || b.createdAt.localeCompare(a.createdAt));

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;

    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page: safePage,
      pageSize,
      totalPages,
    };
  },

  getTransactionById(id: string): Transaction {
    const db = loadDb();
    const tx = db.transactions.find((t) => t.id === id && !t.deletedAt);
    if (!tx) throw new Error('Không tìm thấy giao dịch.');
    return tx;
  },

  createTransaction(input: {
    type: TransactionType;
    amount: number;
    categoryId: string;
    transactionDate: string;
    description: string;
    paymentMethod: string;
    receiptId?: string | null;
  }): Transaction {
    const db = loadDb();
    const cat = db.categories.find((c) => c.id === input.categoryId && !c.deletedAt);
    if (!cat) throw new Error('Vui lòng chọn danh mục hợp lệ.');
    if (cat.type !== input.type) {
      throw new Error('Danh mục không khớp với loại giao dịch Thu/Chi (BR-02).');
    }
    const created: Transaction = {
      id: `tx-${Date.now()}`,
      userId: db.session.user.id,
      categoryId: cat.id,
      categoryName: cat.name,
      categoryIcon: cat.icon,
      type: input.type,
      amount: Math.round(input.amount),
      transactionDate: input.transactionDate,
      description: input.description.trim(),
      paymentMethod: input.paymentMethod,
      receiptId: input.receiptId ?? null,
      createdAt: new Date().toISOString(),
      deletedAt: null,
    };
    db.transactions.unshift(created);
    saveDb(db);
    return created;
  },

  updateTransaction(
    id: string,
    input: {
      type: TransactionType;
      amount: number;
      categoryId: string;
      transactionDate: string;
      description: string;
      paymentMethod: string;
    },
  ): Transaction {
    const db = loadDb();
    const idx = db.transactions.findIndex((t) => t.id === id && !t.deletedAt);
    if (idx === -1) throw new Error('Không tìm thấy giao dịch cần sửa.');
    const cat = db.categories.find((c) => c.id === input.categoryId);
    if (!cat) throw new Error('Danh mục không tồn tại.');
    if (cat.type !== input.type) {
      throw new Error('Danh mục không khớp với loại giao dịch Thu/Chi (BR-02).');
    }
    db.transactions[idx] = {
      ...db.transactions[idx],
      type: input.type,
      amount: Math.round(input.amount),
      categoryId: cat.id,
      categoryName: cat.name,
      categoryIcon: cat.icon,
      transactionDate: input.transactionDate,
      description: input.description.trim(),
      paymentMethod: input.paymentMethod,
    };
    saveDb(db);
    return db.transactions[idx];
  },

  softDeleteTransaction(id: string): void {
    const db = loadDb();
    const tx = db.transactions.find((t) => t.id === id && !t.deletedAt);
    if (!tx) throw new Error('Không tìm thấy giao dịch.');
    tx.deletedAt = new Date().toISOString();
    saveDb(db);
  },

  listBudgets(month: number, year: number): Budget[] {
    const db = loadDb();
    return db.budgets
      .filter((b) => !b.deletedAt && b.month === month && b.year === year)
      .map((b) => computeBudgetItem(b, db));
  },

  upsertBudget(input: { categoryId: string; month: number; year: number; limitAmount: number }): Budget {
    const db = loadDb();
    const existing = db.budgets.find(
      (b) => !b.deletedAt && b.categoryId === input.categoryId && b.month === input.month && b.year === input.year,
    );
    if (existing) {
      existing.limitAmount = Math.round(input.limitAmount);
      saveDb(db);
      return computeBudgetItem(existing, db);
    }
    const created: SandboxDb['budgets'][number] = {
      id: `bgt-${Date.now()}`,
      userId: db.session.user.id,
      categoryId: input.categoryId,
      month: input.month,
      year: input.year,
      limitAmount: Math.round(input.limitAmount),
      deletedAt: null,
    };
    db.budgets.push(created);
    saveDb(db);
    return computeBudgetItem(created, db);
  },

  updateBudget(id: string, input: { categoryId: string; month: number; year: number; limitAmount: number }): Budget {
    const db = loadDb();
    const idx = db.budgets.findIndex((b) => b.id === id && !b.deletedAt);
    if (idx === -1) throw new Error('Không tìm thấy ngân sách.');
    db.budgets[idx] = {
      ...db.budgets[idx],
      categoryId: input.categoryId,
      month: input.month,
      year: input.year,
      limitAmount: Math.round(input.limitAmount),
    };
    saveDb(db);
    return computeBudgetItem(db.budgets[idx], db);
  },

  softDeleteBudget(id: string): void {
    const db = loadDb();
    const b = db.budgets.find((item) => item.id === id && !item.deletedAt);
    if (!b) throw new Error('Không tìm thấy ngân sách.');
    b.deletedAt = new Date().toISOString();
    saveDb(db);
  },

  getMonthlyReport(month: number, year: number): MonthlySummaryReport {
    const db = loadDb();
    const activeTx = db.transactions.filter((t) => !t.deletedAt);

    const monthTx = activeTx.filter((t) => {
      const [y, m] = t.transactionDate.split('-').map(Number);
      return m === month && y === year;
    });

    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevTx = activeTx.filter((t) => {
      const [y, m] = t.transactionDate.split('-').map(Number);
      return m === prevMonth && y === prevYear;
    });

    const totalIncome = monthTx.filter((t) => t.type === 'thu').reduce((s, t) => s + t.amount, 0);
    const totalExpense = monthTx.filter((t) => t.type === 'chi').reduce((s, t) => s + t.amount, 0);
    const balance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.max(0, Math.round((balance / totalIncome) * 100)) : 0;

    const prevMonthIncome = prevTx.filter((t) => t.type === 'thu').reduce((s, t) => s + t.amount, 0);
    const prevMonthExpense = prevTx.filter((t) => t.type === 'chi').reduce((s, t) => s + t.amount, 0);
    const prevMonthBalance = prevMonthIncome - prevMonthExpense;

    const incomeChangePercent =
      prevMonthIncome > 0 ? Number((((totalIncome - prevMonthIncome) / prevMonthIncome) * 100).toFixed(1)) : null;
    const expenseChangePercent =
      prevMonthExpense > 0 ? Number((((totalExpense - prevMonthExpense) / prevMonthExpense) * 100).toFixed(1)) : null;

    const budgets = this.listBudgets(month, year);
    const totalBudgetLimit = budgets.reduce((s, b) => s + b.limitAmount, 0);
    const totalBudgetSpent = budgets.reduce((s, b) => s + b.spentAmount, 0);
    const totalBudgetRemaining = totalBudgetLimit - totalBudgetSpent;
    const budgetUsagePercent =
      totalBudgetLimit > 0 ? Number(((totalBudgetSpent / totalBudgetLimit) * 100).toFixed(1)) : 0;

    // 4 weeks breakdown
    const weeklyBreakdown = [1, 2, 3, 4].map((wk) => {
      const minDay = (wk - 1) * 7 + 1;
      const maxDay = wk === 4 ? 31 : wk * 7;
      const wkTx = monthTx.filter((t) => {
        const day = Number(t.transactionDate.split('-')[2]);
        return day >= minDay && day <= maxDay;
      });
      return {
        weekLabel: `Tuần ${wk}`,
        income: wkTx.filter((t) => t.type === 'thu').reduce((s, t) => s + t.amount, 0),
        expense: wkTx.filter((t) => t.type === 'chi').reduce((s, t) => s + t.amount, 0),
      };
    });

    // 6-month trend ending at selected month/year
    const sixMonthTrend: MonthlySummaryReport['sixMonthTrend'] = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(year, month - 1 - offset, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const txs = activeTx.filter((t) => {
        const [ty, tm] = t.transactionDate.split('-').map(Number);
        return tm === m && ty === y;
      });
      sixMonthTrend.push({
        monthLabel: `${String(m).padStart(2, '0')}/${y}`,
        month: m,
        year: y,
        income: txs.filter((t) => t.type === 'thu').reduce((s, t) => s + t.amount, 0),
        expense: txs.filter((t) => t.type === 'chi').reduce((s, t) => s + t.amount, 0),
      });
    }

    // Category breakdown for expenses
    const expenseCatMap = new Map<string, { name: string; current: number; prev: number }>();
    monthTx
      .filter((t) => t.type === 'chi')
      .forEach((t) => {
        const cur = expenseCatMap.get(t.categoryId) ?? { name: t.categoryName, current: 0, prev: 0 };
        cur.current += t.amount;
        expenseCatMap.set(t.categoryId, cur);
      });
    prevTx
      .filter((t) => t.type === 'chi')
      .forEach((t) => {
        const cur = expenseCatMap.get(t.categoryId) ?? { name: t.categoryName, current: 0, prev: 0 };
        cur.prev += t.amount;
        expenseCatMap.set(t.categoryId, cur);
      });

    const categoryBreakdown = Array.from(expenseCatMap.entries())
      .map(([categoryId, data], index) => {
        const changeAmount = data.current - data.prev;
        const changePercent =
          data.prev > 0 ? Number(((changeAmount / data.prev) * 100).toFixed(1)) : null;
        const sharePercent =
          totalExpense > 0 ? Number(((data.current / totalExpense) * 100).toFixed(1)) : 0;
        return {
          categoryId,
          categoryName: data.name,
          color: CHART_PALETTE[index % CHART_PALETTE.length],
          currentAmount: data.current,
          prevAmount: data.prev,
          changeAmount,
          changePercent,
          sharePercent,
        };
      })
      .sort((a, b) => b.currentAmount - a.currentAmount);

    return {
      month,
      year,
      totalIncome,
      totalExpense,
      balance,
      savingsRate,
      totalBudgetLimit,
      totalBudgetRemaining,
      budgetUsagePercent,
      prevMonthIncome,
      prevMonthExpense,
      prevMonthBalance,
      incomeChangePercent,
      expenseChangePercent,
      balanceDiff: balance - prevMonthBalance,
      weeklyBreakdown,
      sixMonthTrend,
      categoryBreakdown,
      transactionCount: monthTx.length,
    };
  },

  suggestCategory(description: string, type: TransactionType): AiCategorySuggestion {
    const db = loadDb();
    const text = description.toLowerCase();
    const candidates = db.categories.filter((c) => !c.deletedAt && c.type === type);

    const rules: Array<{ keywords: string[]; catName: string; confidence: number }> = [
      { keywords: ['cà phê', 'coffee', 'highlands', 'cơm', 'ăn', 'phở', 'bún', 'bánh', 'trà sữa', 'nhà hàng'], catName: 'Ăn uống', confidence: 94 },
      { keywords: ['xăng', 'grab', 'xe', 'taxi', 'vé', 'gửi xe', 'petrolimex'], catName: 'Di chuyển', confidence: 91 },
      { keywords: ['điện', 'nước', 'internet', 'wifi', 'hóa đơn', 'chung cư', 'vnpt', 'fpt'], catName: 'Hóa đơn', confidence: 95 },
      { keywords: ['siêu thị', 'co.opmart', 'áo', 'quần', 'giày', 'shopee', 'lazada', 'mua'], catName: 'Mua sắm', confidence: 89 },
      { keywords: ['phim', 'cgv', 'nhạc', 'game', 'du lịch', 'vé xem'], catName: 'Giải trí', confidence: 88 },
      { keywords: ['thuốc', 'khám', 'bệnh viện', 'nha khoa', 'vitamin'], catName: 'Sức khỏe', confidence: 92 },
      { keywords: ['học', 'sách', 'khóa học', 'học phí'], catName: 'Giáo dục', confidence: 90 },
      { keywords: ['lương', 'salary', 'công ty'], catName: 'Lương', confidence: 96 },
      { keywords: ['thưởng', 'bonus'], catName: 'Thưởng', confidence: 93 },
      { keywords: ['freelance', 'dự án', 'bán hàng', 'khách hàng'], catName: 'Kinh doanh', confidence: 87 },
    ];

    for (const rule of rules) {
      if (rule.keywords.some((kw) => text.includes(kw))) {
        const matched = candidates.find((c) => c.name === rule.catName);
        if (matched) {
          return {
            categoryId: matched.id,
            categoryName: matched.name,
            confidence: rule.confidence,
            reason: 'Phù hợp với từ khóa trong mô tả giao dịch',
          };
        }
      }
    }

    const fallback = candidates[0] ?? { id: 'cat-chi-khac', name: 'Khác' };
    return {
      categoryId: fallback.id,
      categoryName: fallback.name,
      confidence: 72,
      reason: 'Gợi ý mặc định theo loại giao dịch',
    };
  },

  scanReceiptOCR(file?: File): OcrReceiptResult {
    const db = loadDb();
    const muaSam = db.categories.find((c) => !c.deletedAt && c.name === 'Mua sắm');
    return {
      receiptId: `rcpt-${Date.now()}`,
      imageUrl: file ? URL.createObjectURL(file) : receiptSample,
      merchant: 'Siêu thị Co.opmart Nguyễn Đình Chiểu',
      receiptDate: '2026-12-14',
      totalAmount: 485000,
      suggestedCategoryId: muaSam?.id ?? 'cat-mua-sam',
      suggestedCategoryName: muaSam?.name ?? 'Mua sắm',
      items: [
        { id: 'item-1', name: 'Gạo ST25 túi 5kg', quantity: 1, amount: 195000 },
        { id: 'item-2', name: 'Thịt thăn heo tươi 500g', quantity: 2, amount: 170000 },
        { id: 'item-3', name: 'Sữa tươi Vinamilk hộp 1L', quantity: 3, amount: 120000 },
      ],
      extractionStatus: 'success',
    };
  },

  generateMonthlySummary(month: number, year: number): AiMonthlySummary {
    const report = this.getMonthlyReport(month, year);
    const budgets = this.listBudgets(month, year);
    const exceeded = budgets.filter((b) => b.status === 'exceeded');
    const warning = budgets.filter((b) => b.status === 'warning');
    const monthLabel = `${String(month).padStart(2, '0')}/${year}`;
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevLabel = `${String(prevMonth).padStart(2, '0')}/${prevYear}`;

    if (report.transactionCount === 0) {
      return {
        month,
        year,
        hasData: false,
        transactionCount: 0,
        totalIncome: 0,
        totalExpense: 0,
        topExpenseCategory: null,
        expenseChangePercent: null,
        exceededBudgetCount: 0,
        warningBudgetCount: 0,
        sections: {
          overview: '',
          topCategories: '',
          monthComparison: '',
          budgetStatus: '',
          recommendations: [],
        },
        generatedAt: new Date().toISOString(),
      };
    }

    const top = report.categoryBreakdown[0];
    const second = report.categoryBreakdown[1];
    const third = report.categoryBreakdown[2];

    const overview = `Trong tháng ${monthLabel}, tổng thu nhập của bạn đạt ${formatCurrencyVND(report.totalIncome)} và tổng chi tiêu là ${formatCurrencyVND(report.totalExpense)}. Số dư chênh lệch ${report.balance >= 0 ? 'dương' : 'âm'} ${formatCurrencyVND(Math.abs(report.balance))}, tương đương tỷ lệ tiết kiệm ${report.savingsRate}% thu nhập.`;

    const topCategories = top
      ? `${top.categoryName} là danh mục chi lớn nhất với ${formatCurrencyVND(top.currentAmount)} (chiếm ${top.sharePercent}% tổng chi)${second ? `, tiếp theo là ${second.categoryName} (${formatCurrencyVND(second.currentAmount)}, ${second.sharePercent}%)` : ''}${third ? ` và ${third.categoryName} (${formatCurrencyVND(third.currentAmount)}, ${third.sharePercent}%)` : ''}.`
      : 'Chưa có khoản chi tiêu nào được ghi nhận trong kỳ này.';

    const monthComparison =
      report.prevMonthIncome === 0 && report.prevMonthExpense === 0
        ? `Chưa có dữ liệu của tháng ${prevLabel} để đối chiếu biến động thu chi.`
        : `So với tháng ${prevLabel}, thu nhập ${report.incomeChangePercent !== null ? `${report.incomeChangePercent >= 0 ? 'tăng' : 'giảm'} ${report.incomeChangePercent >= 0 ? '+' : ''}${report.incomeChangePercent}%` : 'thay đổi'} (${formatCurrencyVND(report.totalIncome - report.prevMonthIncome)}), trong khi tổng chi tiêu ${report.expenseChangePercent !== null ? `${report.expenseChangePercent >= 0 ? 'tăng' : 'giảm'} ${report.expenseChangePercent >= 0 ? '+' : ''}${report.expenseChangePercent}%` : 'thay đổi'} (${formatCurrencyVND(report.totalExpense - report.prevMonthExpense)}).`;

    const budgetStatus =
      budgets.length === 0
        ? 'Bạn chưa thiết lập hạn mức ngân sách nào cho tháng này.'
        : `Tổng ngân sách đã sử dụng đạt ${report.budgetUsagePercent}% (còn lại ${formatCurrencyVND(report.totalBudgetRemaining)}). ${exceeded.length > 0 ? `Danh mục ${exceeded.map((b) => `${b.categoryName} (${b.usagePercent}%)`).join(', ')} đã vượt hạn mức.` : 'Không có danh mục nào vượt hạn mức.'}${warning.length > 0 ? ` Mục ${warning.map((b) => `${b.categoryName} (${b.usagePercent}%)`).join(', ')} đang ở mức cảnh báo.` : ''}`;

    const recommendations: string[] = [];
    if (report.balance > 0) {
      recommendations.push(
        `Duy trì kỷ luật chi tiêu hiện tại và cân nhắc trích phần chênh lệch ${formatCurrencyVND(report.balance)} vào quỹ dự phòng cá nhân.`,
      );
    }
    if (exceeded.length > 0) {
      const firstEx = exceeded[0];
      recommendations.push(
        `Kiểm soát chặt các khoản chi thuộc nhóm ${firstEx.categoryName} để bù lại phần vượt ${formatCurrencyVND(Math.abs(firstEx.remainingAmount))}.`,
      );
    } else {
      recommendations.push('Các danh mục ngân sách hiện đều trong tầm kiểm soát; tiếp tục ghi nhận giao dịch đầy đủ.');
    }

    return {
      month,
      year,
      hasData: true,
      transactionCount: report.transactionCount,
      totalIncome: report.totalIncome,
      totalExpense: report.totalExpense,
      topExpenseCategory: top
        ? { name: top.categoryName, amount: top.currentAmount, sharePercent: top.sharePercent }
        : null,
      expenseChangePercent: report.expenseChangePercent,
      exceededBudgetCount: exceeded.length,
      warningBudgetCount: warning.length,
      sections: {
        overview,
        topCategories,
        monthComparison,
        budgetStatus,
        recommendations,
      },
      generatedAt: new Date().toISOString(),
    };
  },

  listTrashItems(params?: { kind?: 'all' | TrashEntityKind; search?: string; days?: 'all' | '7d' | '30d' }): TrashItem[] {
    const db = loadDb();
    const now = Date.now();
    const items: TrashItem[] = [];

    db.transactions
      .filter((t) => Boolean(t.deletedAt))
      .forEach((t) => {
        items.push({
          id: `trash-tx-${t.id}`,
          entityId: t.id,
          kind: 'giao-dich',
          title: t.description,
          meta: `${t.categoryName} • ${t.type === 'thu' ? '+' : '-'}${formatCurrencyVND(t.amount)} • ${t.paymentMethod}`,
          deletedAt: t.deletedAt!,
        });
      });

    db.categories
      .filter((c) => Boolean(c.deletedAt))
      .forEach((c) => {
        const linked = db.transactions.filter((t) => !t.deletedAt && t.categoryId === c.id).length || c.transactionCount;
        items.push({
          id: `trash-cat-${c.id}`,
          entityId: c.id,
          kind: 'danh-muc',
          title: c.name,
          meta: `Danh mục ${c.type === 'thu' ? 'Thu' : 'Chi'} • ${linked} giao dịch liên kết`,
          deletedAt: c.deletedAt!,
        });
      });

    db.budgets
      .filter((b) => Boolean(b.deletedAt))
      .forEach((b) => {
        const cat = db.categories.find((c) => c.id === b.categoryId);
        items.push({
          id: `trash-bgt-${b.id}`,
          entityId: b.id,
          kind: 'ngan-sach',
          title: `Ngân sách ${cat?.name ?? 'Danh mục'} (${String(b.month).padStart(2, '0')}/${b.year})`,
          meta: `Hạn mức: ${formatCurrencyVND(b.limitAmount)} • Kỳ ${String(b.month).padStart(2, '0')}/${b.year}`,
          deletedAt: b.deletedAt!,
        });
      });

    return items
      .filter((item) => {
        if (params?.kind && params.kind !== 'all' && item.kind !== params.kind) return false;
        if (params?.search?.trim()) {
          const q = params.search.trim().toLowerCase();
          if (!item.title.toLowerCase().includes(q) && !item.meta.toLowerCase().includes(q)) return false;
        }
        if (params?.days && params.days !== 'all') {
          const maxDays = params.days === '7d' ? 7 : 30;
          const diffDays = (now - new Date(item.deletedAt).getTime()) / (1000 * 60 * 60 * 24);
          if (diffDays > maxDays) return false;
        }
        return true;
      })
      .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  },

  restoreTrashItem(kind: TrashEntityKind, entityId: string): void {
    const db = loadDb();
    if (kind === 'giao-dich') {
      const tx = db.transactions.find((t) => t.id === entityId);
      if (tx) tx.deletedAt = null;
    } else if (kind === 'danh-muc') {
      const cat = db.categories.find((c) => c.id === entityId);
      if (cat) cat.deletedAt = null;
    } else {
      const b = db.budgets.find((item) => item.id === entityId);
      if (b) b.deletedAt = null;
    }
    saveDb(db);
  },

  restoreAllTrash(): void {
    const db = loadDb();
    db.transactions.forEach((t) => {
      if (t.deletedAt) t.deletedAt = null;
    });
    db.categories.forEach((c) => {
      if (c.deletedAt) c.deletedAt = null;
    });
    db.budgets.forEach((b) => {
      if (b.deletedAt) b.deletedAt = null;
    });
    saveDb(db);
  },

  hardDeleteTrashItem(kind: TrashEntityKind, entityId: string): void {
    const db = loadDb();
    if (kind === 'giao-dich') {
      db.transactions = db.transactions.filter((t) => t.id !== entityId);
    } else if (kind === 'danh-muc') {
      db.categories = db.categories.filter((c) => c.id !== entityId);
    } else {
      db.budgets = db.budgets.filter((b) => b.id !== entityId);
    }
    saveDb(db);
  },

  hardDeleteAllTrash(): void {
    const db = loadDb();
    db.transactions = db.transactions.filter((t) => !t.deletedAt);
    db.categories = db.categories.filter((c) => !c.deletedAt);
    db.budgets = db.budgets.filter((b) => !b.deletedAt);
    saveDb(db);
  },
};

export { formatDateDMY };
