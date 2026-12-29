/**
 * Format số tiền VND có dấu chấm phân cách hàng nghìn và hậu tố `đ`.
 * Ví dụ: 25000000 -> "25.000.000đ"
 */
export function formatCurrencyVND(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString('vi-VN');
  return safe < 0 ? `-${formatted}đ` : `${formatted}đ`;
}

/**
 * Format số tiền có dấu +/- theo loại thu chi.
 */
export function formatCurrencySigned(amount: number, type: 'thu' | 'chi'): string {
  const safe = Math.abs(Math.round(Number.isFinite(amount) ? amount : 0));
  const formatted = safe.toLocaleString('vi-VN');
  return type === 'thu' ? `+${formatted}đ` : `-${formatted}đ`;
}

/**
 * Format chuỗi input số tiền dạng 185000 -> "185.000"
 */
export function formatAmountInput(value: string | number): string {
  const digits = String(value).replace(/[^\d]/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('vi-VN');
}

/**
 * Parse chuỗi nhập tiền tệ ("185.000" hoặc "185000") thành số nguyên dương.
 */
export function parseAmountInput(value: string): number {
  const digits = value.replace(/[^\d]/g, '');
  if (!digits) return 0;
  return Number(digits);
}

/**
 * Format rút gọn triệu đồng cho mobile/biểu đồ (ví dụ: 12.500.000 -> "12,5tr").
 */
export function formatCompactMillion(amount: number): string {
  const m = amount / 1_000_000;
  if (Math.abs(m) < 0.1 && amount !== 0) {
    return formatCurrencyVND(amount);
  }
  return `${m.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr`;
}

/**
 * Chuyển ISO date YYYY-MM-DD (hoặc ISO timestamp) sang DD/MM/YYYY.
 */
export function formatDateDMY(isoDate: string): string {
  if (!isoDate) return '';
  const datePart = isoDate.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Chuyển ISO timestamp sang "DD/MM/YYYY HH:mm".
 */
export function formatDateTimeDMY(isoDateTime: string): string {
  if (!isoDateTime) return '';
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return formatDateDMY(isoDateTime);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

/**
 * Chuyển DD/MM/YYYY sang YYYY-MM-DD. Trả về null nếu không hợp lệ.
 */
export function parseDMYToISO(dmy: string): string | null {
  const trimmed = dmy.trim();
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function formatMonthKey(month: number, year: number): string {
  return `${String(month).padStart(2, '0')}/${year}`;
}

export function parseMonthKey(key: string): { month: number; year: number } {
  const [m, y] = key.split('/').map(Number);
  return { month: m || 12, year: y || 2026 };
}

export function formatPercentVi(value: number, decimals = 1): string {
  const rounded = Number(value.toFixed(decimals));
  return `${rounded.toLocaleString('vi-VN', { maximumFractionDigits: decimals })}%`;
}
