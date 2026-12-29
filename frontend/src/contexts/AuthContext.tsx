import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { DataMode, User, UserPreferences } from '../types';
import {
  getAuthToken,
  getDataMode,
  registerUnauthorizedHandler,
  setAuthToken,
  setDataMode,
} from '../services/apiClient';
import { authService, type LoginPayload, type RegisterPayload } from '../services/authService';
import { sandboxStore } from '../services/sandboxStore';

const DEFAULT_PREFERENCES: UserPreferences = {
  currency: 'VND',
  dateFormat: 'DD/MM/YYYY',
  budgetAlertThreshold: 80,
  autoAiCategorySuggestion: true,
};

interface AuthContextValue {
  user: User | null;
  preferences: UserPreferences;
  isAuthenticated: boolean;
  isInitializing: boolean;
  dataMode: DataMode;
  selectedMonthKey: string;
  setSelectedMonthKey: (key: string) => void;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  enterSandboxDemo: (email?: string) => void;
  switchDataMode: (mode: DataMode) => void;
  refreshSession: () => Promise<void>;
  updateLocalSession: (user: User, prefs?: UserPreferences) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [dataMode, setModeState] = useState<DataMode>(() => getDataMode());
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('12/2026');

  const refreshSession = useCallback(async () => {
    const token = getAuthToken();
    const currentMode = getDataMode();
    if (!token) {
      setUser(null);
      setIsInitializing(false);
      return;
    }

    if (currentMode === 'sandbox') {
      const session = sandboxStore.getSession();
      setUser(session.user);
      setPreferences(session.preferences);
      setIsInitializing(false);
      return;
    }

    try {
      const session = await authService.getCurrentSession();
      setUser(session.user);
      setPreferences(session.preferences);
    } catch {
      setAuthToken(null);
      setUser(null);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
    });
    void refreshSession();
    return () => registerUnauthorizedHandler(null);
  }, [refreshSession]);

  const login = useCallback(async (payload: LoginPayload) => {
    const session = await authService.login(payload);
    setUser(session.user);
    setPreferences(session.preferences);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const session = await authService.register(payload);
    setUser(session.user);
    setPreferences(session.preferences);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const switchDataMode = useCallback((mode: DataMode) => {
    setDataMode(mode);
    setModeState(mode);
  }, []);

  const enterSandboxDemo = useCallback((email = 'minhanh.nguyen@gmail.com') => {
    setDataMode('sandbox');
    setModeState('sandbox');
    const session = sandboxStore.login(email);
    setAuthToken(session.token);
    setUser(session.user);
    setPreferences(session.preferences);
  }, []);

  const updateLocalSession = useCallback((nextUser: User, nextPrefs?: UserPreferences) => {
    setUser(nextUser);
    if (nextPrefs) setPreferences(nextPrefs);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        isAuthenticated: Boolean(user),
        isInitializing,
        dataMode,
        selectedMonthKey,
        setSelectedMonthKey,
        login,
        register,
        logout,
        enterSandboxDemo,
        switchDataMode,
        refreshSession,
        updateLocalSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
