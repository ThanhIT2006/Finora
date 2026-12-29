import { parseAmountInput, parseDMYToISO } from './format.ts';

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Vui lòng nhập địa chỉ email.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Vui lòng nhập địa chỉ email hợp lệ.';
  }
  return null;
}

export function validateRequiredText(value: string, fieldLabel: string, minLen = 1): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `Vui lòng nhập ${fieldLabel.toLowerCase()}.`;
  if (trimmed.length < minLen) return `${fieldLabel} cần tối thiểu ${minLen} ký tự.`;
  return null;
}

export function validatePassword(password: string, minLen = 6): string | null {
  if (!password) return 'Vui lòng nhập mật khẩu.';
  if (password.length < minLen) return `Mật khẩu cần tối thiểu ${minLen} ký tự.`;
  return null;
}

export function validatePositiveAmount(amountText: string, label = 'Số tiền giao dịch'): string | null {
  const num = parseAmountInput(amountText);
  if (!Number.isFinite(num) || num <= 0) {
    return `${label} phải lớn hơn 0đ.`;
  }
  return null;
}

export function validateDateDMY(dateText: string): string | null {
  if (!dateText.trim()) return 'Vui lòng nhập ngày phát sinh.';
  const iso = parseDMYToISO(dateText);
  if (!iso) return 'Ngày không hợp lệ. Vui lòng nhập theo định dạng DD/MM/YYYY.';
  return null;
}

export function validateReceiptFile(file: File): string | null {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return 'Định dạng ảnh không được hỗ trợ. Vui lòng chọn tệp JPG, PNG hoặc WEBP.';
  }
  const maxBytes = 10 * 1024 * 1024; // 10MB
  if (file.size > maxBytes) {
    return 'Kích thước ảnh vượt quá giới hạn 10MB.';
  }
  return null;
}
