import type { DataMode } from '../types';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly isNetworkError: boolean;
  public readonly details?: unknown;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      isNetworkError?: boolean;
      details?: unknown;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.code = options.code ?? 'UNKNOWN_ERROR';
    this.isNetworkError = options.isNetworkError ?? false;
    this.details = options.details;
  }
}

export const API_BASE_URL: string =
  import.meta.env?.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:8080/api/v1';

const TOKEN_STORAGE_KEY = 'finora_auth_token';
const USER_STORAGE_KEY = 'finora_auth_user';
const DATA_MODE_STORAGE_KEY = 'finora_data_mode';

let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

export function getStoredUserJson(): string | null {
  return localStorage.getItem(USER_STORAGE_KEY);
}

export function setStoredUserJson(json: string | null): void {
  if (json) {
    localStorage.setItem(USER_STORAGE_KEY, json);
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

export function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

export function getDataMode(): DataMode {
  const saved = localStorage.getItem(DATA_MODE_STORAGE_KEY);
  if (saved === 'sandbox' || saved === 'api') return saved;
  return import.meta.env?.VITE_DATA_MODE === 'sandbox' ? 'sandbox' : 'api';
}

export function setDataMode(mode: DataMode): void {
  localStorage.setItem(DATA_MODE_STORAGE_KEY, mode);
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeoutMs?: number;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, timeoutMs = 15000, ...rest } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const token = getAuthToken();
  const isLoginRequest = path === '/auth/login';
  if (token && !isLoginRequest && isJwtExpired(token)) {
    setAuthToken(null);
    unauthorizedHandler?.();
    throw new ApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', {
      status: 401,
      code: 'TOKEN_EXPIRED',
    });
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(!isFormData && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : await response.text().catch(() => null);

    if (!response.ok) {
      const serverMessage =
        (payload && typeof payload === 'object' && 'message' in payload && String(payload.message)) ||
        `Yêu cầu thất bại (HTTP ${response.status}).`;

      if (response.status === 401) {
        setAuthToken(null);
        if (!isLoginRequest) {
          unauthorizedHandler?.();
        }
      }

      throw new ApiError(serverMessage, {
        status: response.status,
        code:
          (payload && typeof payload === 'object' && 'code' in payload && String(payload.code)) ||
          `HTTP_${response.status}`,
        details: payload,
      });
    }

    if (payload && typeof payload === 'object' && 'data' in payload && Object.keys(payload).length <= 3) {
      return (payload as { data: T }).data;
    }
    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;

    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(
        `Hết thời gian chờ phản hồi từ máy chủ (${API_BASE_URL}).`,
        { status: 0, code: 'TIMEOUT', isNetworkError: true },
      );
    }

    throw new ApiError(
      `Không thể kết nối đến Backend API (${API_BASE_URL}). Hãy kiểm tra máy chủ Backend hoặc chuyển sang chế độ Sandbox ngoại tuyến để kiểm thử giao diện.`,
      { status: 0, code: 'NETWORK_UNREACHABLE', isNetworkError: true, details: err },
    );
  } finally {
    window.clearTimeout(timer);
  }
}
