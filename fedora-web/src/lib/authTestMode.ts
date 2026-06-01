import type { AuthUser, DashboardOrder, UserProfile } from '../types/auth';

export const FEDORA_TEST_SESSION_KEY = 'fedora_test_session';

/** Dev default on; set VITE_DASHBOARD_TEST_MODE=true|false to override. */
export function isDashboardTestMode(): boolean {
  const env = import.meta.env.VITE_DASHBOARD_TEST_MODE?.trim().toLowerCase();
  if (env === 'true') return true;
  if (env === 'false') return false;
  return import.meta.env.DEV;
}

export function isTestSessionActive(): boolean {
  if (!isDashboardTestMode()) return false;
  try {
    return localStorage.getItem(FEDORA_TEST_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function activateTestSession(): void {
  if (!isDashboardTestMode()) return;
  localStorage.setItem(FEDORA_TEST_SESSION_KEY, '1');
  window.dispatchEvent(new Event('fedora-auth-changed'));
}

export function clearTestSession(): void {
  try {
    localStorage.removeItem(FEDORA_TEST_SESSION_KEY);
  } catch {
    /* ignore */
  }
}

export const TEST_AUTH_USER: AuthUser = {
  id: 'fedora_test_user',
  email: 'test@fedora.vip',
  displayName: 'Test User',
  avatarUrl: null,
  provider: 'email',
};

export const TEST_PROFILE: UserProfile = {
  id: 'fedora_test_user',
  username: 'fedora_test',
  display_name: 'Test User',
  avatar_url: null,
  bio: 'Dashboard test mode — no real account.',
  updated_at: new Date().toISOString(),
};

export const TEST_ORDERS: DashboardOrder[] = [
  {
    id: 'test-order-001',
    status: 'completed',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    total: 15,
    currency: 'USD',
    gateway: 'komerza',
    items: [{ name: 'Fedora Script Hub', quantity: 1, variantName: 'Lifetime' }],
    licenseKeys: ['FEDORA-TEST-XXXX-YYYY-ZZZZ'],
  },
  {
    id: 'test-order-002',
    status: 'completed',
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    total: 20,
    currency: 'USD',
    items: [{ name: 'Fedora External', quantity: 1, variantName: 'Lifetime' }],
    licenseKeys: ['FEDORA-EXT-TEST-1234'],
  },
];
