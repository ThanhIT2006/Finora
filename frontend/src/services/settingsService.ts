import type { AuthSession, UserPreferences } from '../types';
import { apiRequest, getDataMode } from './apiClient';
import { sandboxStore } from './sandboxStore';

export const settingsService = {
  async updateProfile(data: { name: string; email: string; avatarUrl?: string }): Promise<AuthSession> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.updateProfile(data);
    }
    return apiRequest<AuthSession>('/users/profile', {
      method: 'PUT',
      body: data,
    });
  },

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<void> {
    if (getDataMode() === 'sandbox') {
      if (data.newPassword.length < 8) {
        throw new Error('Mật khẩu mới cần tối thiểu 8 ký tự.');
      }
      return;
    }
    await apiRequest<void>('/users/password', {
      method: 'PUT',
      body: data,
    });
  },

  async updatePreferences(prefs: Partial<UserPreferences>): Promise<AuthSession> {
    if (getDataMode() === 'sandbox') {
      return sandboxStore.updatePreferences(prefs);
    }
    return apiRequest<AuthSession>('/users/preferences', {
      method: 'PUT',
      body: prefs,
    });
  },
};
