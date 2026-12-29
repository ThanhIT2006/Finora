import type { AuthSession, User, UserPreferences } from '../types';
import {
  ApiError,
  apiRequest,
  getAuthToken,
  getDataMode,
  getStoredUserJson,
  isJwtExpired,
  setAuthToken,
  setStoredUserJson,
} from './apiClient';
import { sandboxStore } from './sandboxStore';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface BackendLoginData {
  accessToken: string;
  tokenType: string;
  user: {
    id: number | string;
    fullName: string;
    email: string;
    role: string;
  };
}

const DEFAULT_PREFERENCES: UserPreferences = {
  currency: 'VND',
  dateFormat: 'DD/MM/YYYY',
  budgetAlertThreshold: 80,
  autoAiCategorySuggestion: true,
};

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    if (getDataMode() === 'sandbox') {
      const session = sandboxStore.login(payload.email);
      setAuthToken(session.token);
      return session;
    }

    const data = await apiRequest<BackendLoginData>('/auth/login', {
      method: 'POST',
      body: {
        email: payload.email.trim(),
        password: payload.password,
      },
    });

    const user: User = {
      id: String(data.user.id),
      name: data.user.fullName,
      fullName: data.user.fullName,
      email: data.user.email,
      role: data.user.role,
      createdAt: '',
    };

    setAuthToken(data.accessToken);
    setStoredUserJson(JSON.stringify(user));

    return {
      user,
      token: data.accessToken,
      preferences: DEFAULT_PREFERENCES,
    };
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    if (getDataMode() === 'sandbox') {
      const session = sandboxStore.register(payload.name, payload.email);
      setAuthToken(session.token);
      return session;
    }
    const session = await apiRequest<AuthSession>('/auth/register', {
      method: 'POST',
      body: payload,
    });
    setAuthToken(session.token);
    return session;
  },

  async getCurrentSession(): Promise<AuthSession> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.getSession();
    }

    const token = getAuthToken();
    if (!token || isJwtExpired(token)) {
      setAuthToken(null);
      throw new ApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', {
        status: 401,
        code: 'TOKEN_EXPIRED',
      });
    }

    const rawUser = getStoredUserJson();
    if (!rawUser) {
      setAuthToken(null);
      throw new ApiError('Không tìm thấy thông tin phiên đăng nhập.', {
        status: 401,
        code: 'UNAUTHORIZED',
      });
    }

    try {
      const user = JSON.parse(rawUser) as User;
      return {
        user,
        token,
        preferences: DEFAULT_PREFERENCES,
      };
    } catch {
      setAuthToken(null);
      throw new ApiError('Dữ liệu phiên đăng nhập không hợp lệ.', {
        status: 401,
        code: 'UNAUTHORIZED',
      });
    }
  },

  async logout(): Promise<void> {
    setAuthToken(null);
  },
};
