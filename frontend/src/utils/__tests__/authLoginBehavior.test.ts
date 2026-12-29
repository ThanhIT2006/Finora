import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';

// Minimal browser globals for testing apiClient behavior in Node test runner
const storage = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  get length() {
    return storage.size;
  },
  clear() {
    storage.clear();
  },
  getItem(key: string) {
    return storage.get(key) ?? null;
  },
  key(index: number) {
    return Array.from(storage.keys())[index] ?? null;
  },
  removeItem(key: string) {
    storage.delete(key);
  },
  setItem(key: string, value: string) {
    storage.set(key, String(value));
  },
};

(globalThis as unknown as { window: { setTimeout: typeof setTimeout; clearTimeout: typeof clearTimeout } }).window = {
  setTimeout,
  clearTimeout,
};

import {
  ApiError,
  apiRequest,
  getAuthToken,
  getDataMode,
  isJwtExpired,
  registerUnauthorizedHandler,
  setAuthToken,
  setDataMode,
  setStoredUserJson,
} from '../../services/apiClient.ts';

function createJwtWithExp(expSecondsFromNow: number): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ sub: 'demo@finora.local', exp: Math.floor(Date.now() / 1000) + expSecondsFromNow }),
  ).toString('base64url');
  return `${header}.${payload}.signature`;
}

beforeEach(() => {
  storage.clear();
  setDataMode('api');
  registerUnauthorizedHandler(null);
});

test('POST /auth/login sends credentials to Backend and unwraps success data envelope', async () => {
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(url);
    capturedInit = init;
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Đăng nhập thành công',
        data: {
          accessToken: 'jwt.header.payload',
          tokenType: 'Bearer',
          user: {
            id: 1,
            fullName: 'Finora Demo',
            email: 'demo@finora.local',
            role: 'USER',
          },
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  }) as typeof fetch;

  const data = await apiRequest<{
    accessToken: string;
    tokenType: string;
    user: { id: number; fullName: string; email: string; role: string };
  }>('/auth/login', {
    method: 'POST',
    body: { email: 'demo@finora.local', password: 'Finora@Demo2026!' },
  });

  assert.equal(capturedUrl, 'http://localhost:8080/api/v1/auth/login');
  assert.equal(capturedInit?.method, 'POST');
  assert.equal(
    capturedInit?.body,
    JSON.stringify({ email: 'demo@finora.local', password: 'Finora@Demo2026!' }),
  );
  assert.equal(data.accessToken, 'jwt.header.payload');
  assert.equal(data.user.fullName, 'Finora Demo');
  assert.equal(data.user.role, 'USER');
});

test('API login failure surfaces backend error and never switches dataMode to sandbox', async () => {
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Email hoặc mật khẩu không chính xác.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } },
    )) as typeof fetch;

  await assert.rejects(
    () =>
      apiRequest('/auth/login', {
        method: 'POST',
        body: { email: 'demo@finora.local', password: 'wrong' },
      }),
    (err: unknown) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 401);
      assert.equal(err.code, 'INVALID_CREDENTIALS');
      assert.equal(err.message, 'Email hoặc mật khẩu không chính xác.');
      assert.equal(err.isNetworkError, false);
      return true;
    },
  );

  assert.equal(getDataMode(), 'api');
});

test('Expired JWT clears stored auth and invokes unauthorized handler without calling backend', async () => {
  const expiredToken = createJwtWithExp(-60);
  setAuthToken(expiredToken);
  setStoredUserJson(JSON.stringify({ id: '1', name: 'Finora Demo', email: 'demo@finora.local' }));

  assert.equal(isJwtExpired(expiredToken), true);
  assert.equal(isJwtExpired(createJwtWithExp(3600)), false);

  let unauthorizedCalled = false;
  registerUnauthorizedHandler(() => {
    unauthorizedCalled = true;
  });

  let fetchCalled = false;
  globalThis.fetch = (async () => {
    fetchCalled = true;
    return new Response('{}', { status: 200 });
  }) as typeof fetch;

  await assert.rejects(
    () => apiRequest('/transactions'),
    (err: unknown) => err instanceof ApiError && err.status === 401 && err.code === 'TOKEN_EXPIRED',
  );

  assert.equal(fetchCalled, false);
  assert.equal(unauthorizedCalled, true);
  assert.equal(getAuthToken(), null);
});
