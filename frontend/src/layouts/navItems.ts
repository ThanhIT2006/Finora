export interface NavItem {
  to: string;
  label: string;
  icon: string;
}

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Tổng quan', icon: 'dashboard' },
  { to: '/transactions', label: 'Giao dịch', icon: 'receipt_long' },
  { to: '/categories', label: 'Danh mục', icon: 'category' },
  { to: '/budgets', label: 'Ngân sách', icon: 'account_balance_wallet' },
  { to: '/reports', label: 'Báo cáo tháng', icon: 'bar_chart' },
  { to: '/trash', label: 'Thùng rác', icon: 'delete_sweep' },
  { to: '/settings', label: 'Cài đặt', icon: 'settings' },
];

export const MOBILE_BOTTOM_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Tổng quan', icon: 'dashboard' },
  { to: '/transactions', label: 'Giao dịch', icon: 'receipt_long' },
  { to: '/budgets', label: 'Ngân sách', icon: 'account_balance_wallet' },
  { to: '/transactions/ocr', label: 'Quét AI', icon: 'document_scanner' },
];

export const AVAILABLE_MONTHS = [
  '12/2026',
  '11/2026',
  '10/2026',
  '09/2026',
  '08/2026',
  '07/2026',
  '01/2027',
];
