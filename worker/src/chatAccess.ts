import { isAllowedSupabaseUrl } from './security';
import type { Env } from './index';
import type { UserIdentity } from './authIdentity';
import {
  collectLicenseKeysFromOrders,
  fetchKomerzaOrdersForEmail,
} from './komerzaOrders';

export type ChatRole = 'guest' | 'client' | 'staff';

export type ChatAccessResult = {
  canAccess: boolean;
  role: ChatRole;
  hasOrder: boolean;
  hasRedeemed: boolean;
  needsRedeem: boolean;
};

type ChatMemberRow = {
  account_id: string;
  email: string;
  role: string;
  client_since: string | null;
};

type RedemptionRow = {
  license_key: string;
  account_id: string;
};

function supabaseKey(env: Env): string | null {
  return env.SUPABASE_SERVICE_ROLE_KEY?.trim() || env.SUPABASE_ANON_KEY?.trim() || null;
}

export function normalizeLicenseKey(raw: string): string {
  return raw.trim().replace(/\s+/g, '').toUpperCase();
}

async function getChatMember(env: Env, accountId: string): Promise<ChatMemberRow | null> {
  const key = supabaseKey(env);
  if (!key || !env.SUPABASE_URL || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return null;
  }

  const url = new URL(`${env.SUPABASE_URL}/rest/v1/chat_members`);
  url.searchParams.set('account_id', `eq.${accountId}`);
  url.searchParams.set('select', 'account_id,email,role,client_since');
  url.searchParams.set('limit', '1');

  const res = await fetch(url.toString(), {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) return null;
  const rows = (await res.json()) as ChatMemberRow[];
  return rows[0] ?? null;
}

export async function promoteToClient(
  env: Env,
  identity: UserIdentity,
  displayName?: string | null,
): Promise<ChatRole> {
  const key = supabaseKey(env);
  if (!key || !env.SUPABASE_URL || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return 'guest';
  }

  const existing = await getChatMember(env, identity.accountId);
  if (existing?.role === 'staff') return 'staff';
  if (existing?.role === 'client') return 'client';

  const now = new Date().toISOString();
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/chat_members`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify({
      account_id: identity.accountId,
      email: identity.email,
      display_name: displayName?.trim().slice(0, 40) || null,
      role: 'client',
      client_since: now,
      updated_at: now,
    }),
  });

  if (!res.ok) {
    const patch = await fetch(
      `${env.SUPABASE_URL}/rest/v1/chat_members?account_id=eq.${encodeURIComponent(identity.accountId)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          role: 'client',
          client_since: now,
          email: identity.email,
          updated_at: now,
        }),
      },
    );
    if (!patch.ok) return existing?.role === 'client' ? 'client' : 'guest';
  }

  return 'client';
}

async function hasRedemptionForAccount(env: Env, accountId: string): Promise<boolean> {
  const key = supabaseKey(env);
  if (!key || !env.SUPABASE_URL || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return false;
  }

  const url = new URL(`${env.SUPABASE_URL}/rest/v1/license_redemptions`);
  url.searchParams.set('account_id', `eq.${accountId}`);
  url.searchParams.set('select', 'license_key');
  url.searchParams.set('limit', '1');

  const res = await fetch(url.toString(), {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: 'application/json',
      Prefer: 'count=exact',
    },
  });

  if (!res.ok) return false;
  const rows = (await res.json()) as RedemptionRow[];
  return rows.length > 0;
}

export async function resolveChatAccess(
  env: Env,
  identity: UserIdentity,
  displayName?: string | null,
): Promise<ChatAccessResult> {
  const member = await getChatMember(env, identity.accountId);
  if (member?.role === 'staff') {
    return {
      canAccess: true,
      role: 'staff',
      hasOrder: false,
      hasRedeemed: false,
      needsRedeem: false,
    };
  }
  if (member?.role === 'client') {
    return {
      canAccess: true,
      role: 'client',
      hasOrder: false,
      hasRedeemed: true,
      needsRedeem: false,
    };
  }

  const orders = await fetchKomerzaOrdersForEmail(env, identity.email);
  const hasOrder = orders.length > 0;

  if (hasOrder) {
    await promoteToClient(env, identity, displayName);
    return {
      canAccess: true,
      role: 'client',
      hasOrder: true,
      hasRedeemed: false,
      needsRedeem: false,
    };
  }

  const hasRedeemed = await hasRedemptionForAccount(env, identity.accountId);
  if (hasRedeemed) {
    await promoteToClient(env, identity, displayName);
    return {
      canAccess: true,
      role: 'client',
      hasOrder: false,
      hasRedeemed: true,
      needsRedeem: false,
    };
  }

  return {
    canAccess: false,
    role: 'guest',
    hasOrder: false,
    hasRedeemed: false,
    needsRedeem: true,
  };
}

export async function redeemLicenseKey(
  env: Env,
  identity: UserIdentity,
  rawKey: string,
  displayName?: string | null,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const licenseKey = normalizeLicenseKey(rawKey);
  if (licenseKey.length < 4 || licenseKey.length > 512) {
    return { ok: false, error: 'Enter a valid license key from your order.' };
  }

  const key = supabaseKey(env);
  if (!key || !env.SUPABASE_URL || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return { ok: false, error: 'Redemption is not configured.' };
  }

  const existingUrl = new URL(`${env.SUPABASE_URL}/rest/v1/license_redemptions`);
  existingUrl.searchParams.set('license_key', `eq.${licenseKey}`);
  existingUrl.searchParams.set('select', 'account_id');

  const existingRes = await fetch(existingUrl.toString(), {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: 'application/json',
    },
  });

  if (existingRes.ok) {
    const existing = (await existingRes.json()) as RedemptionRow[];
    if (existing[0]) {
      if (existing[0].account_id === identity.accountId) {
        await promoteToClient(env, identity, displayName);
        return { ok: true };
      }
      return { ok: false, error: 'This license key was already redeemed.' };
    }
  }

  const orders = await fetchKomerzaOrdersForEmail(env, identity.email);
  const ownedKeys = collectLicenseKeysFromOrders(orders).map(normalizeLicenseKey);
  if (!ownedKeys.includes(licenseKey)) {
    return {
      ok: false,
      error: 'License key not found on your account. Use the email from checkout.',
    };
  }

  const insertRes = await fetch(`${env.SUPABASE_URL}/rest/v1/license_redemptions`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      license_key: licenseKey,
      account_id: identity.accountId,
      email: identity.email,
    }),
  });

  if (!insertRes.ok) {
    return { ok: false, error: 'Could not redeem license. Try again.' };
  }

  await promoteToClient(env, identity, displayName);
  return { ok: true };
}
