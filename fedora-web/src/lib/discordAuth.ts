import { getSupabaseAnonKey, getSupabaseUrl } from './supabaseConfig';

export const FEDORA_SESSION_KEY = 'fedora_session';
export const DISCORD_POST_LOGIN_KEY = 'fedora_post_login_redirect';

const DISCORD_CLIENT_ID =
  import.meta.env.VITE_DISCORD_CLIENT_ID?.trim() || '1503814562363736135';

export type FedoraDiscordSession = {
  provider: 'discord';
  userId: string;
  user: {
    id: string;
    username: string | null;
    global_name: string | null;
    email: string | null;
    avatar_url: string | null;
  };
  issued_at: number;
};

function b64UrlEncode(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

async function sha256(str: string): Promise<ArrayBuffer> {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
}

function randomVerifier(): string {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return b64UrlEncode(arr);
}

export function getDiscordRedirectUri(): string {
  return `${window.location.origin}/discord-callback`;
}

export function readDiscordSession(): FedoraDiscordSession | null {
  try {
    const raw = localStorage.getItem(FEDORA_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FedoraDiscordSession;
    if (!parsed?.userId || parsed.provider !== 'discord') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeDiscordSession(session: FedoraDiscordSession): void {
  localStorage.setItem(FEDORA_SESSION_KEY, JSON.stringify(session));
}

export function clearDiscordSession(): void {
  localStorage.removeItem(FEDORA_SESSION_KEY);
}

export function discordAvatarUrl(user: { id: string; avatar: string | null }): string | null {
  if (!user.id || !user.avatar) return null;
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`;
}

export async function startDiscordLogin(postLoginPath = '/dashboard'): Promise<string | null> {
  if (!DISCORD_CLIENT_ID) {
    return 'Discord login is not configured.';
  }

  const verifier = randomVerifier();
  const challenge = b64UrlEncode(await sha256(verifier));
  sessionStorage.setItem('fedora_dc_pkce_verifier', verifier);

  const stateArr = new Uint8Array(16);
  crypto.getRandomValues(stateArr);
  const state = b64UrlEncode(stateArr);
  sessionStorage.setItem('fedora_dc_oauth_state', state);
  sessionStorage.setItem(DISCORD_POST_LOGIN_KEY, postLoginPath);

  const url = new URL('https://discord.com/oauth2/authorize');
  url.searchParams.set('client_id', DISCORD_CLIENT_ID);
  url.searchParams.set('redirect_uri', getDiscordRedirectUri());
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'identify email');
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('code_challenge_method', 'S256');

  window.location.href = url.toString();
  return null;
}

async function exchangeDiscordCode(code: string, verifier: string) {
  const body = new URLSearchParams();
  body.set('client_id', DISCORD_CLIENT_ID);
  body.set('grant_type', 'authorization_code');
  body.set('code', code);
  body.set('redirect_uri', getDiscordRedirectUri());
  body.set('code_verifier', verifier);

  const res = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const json = (await res.json()) as { access_token?: string; error_description?: string; error?: string };
  if (!res.ok) {
    throw new Error(json.error_description || json.error || 'Discord token exchange failed');
  }
  return json;
}

async function fetchDiscordUser(accessToken: string) {
  const res = await fetch('https://discord.com/api/users/@me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const json = (await res.json()) as {
    id: string;
    username?: string;
    global_name?: string;
    email?: string;
    avatar?: string;
  };
  if (!res.ok) throw new Error('Failed to load Discord profile');
  return json;
}

export async function syncDiscordUserToSupabase(user: {
  id: string;
  username?: string;
  global_name?: string | null;
  email?: string | null;
  avatar?: string | null;
}): Promise<void> {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  const payload = [
    {
      id: String(user.id),
      discord_id: String(user.id),
      discord_username: user.username ?? null,
      discord_global_name: user.global_name ?? null,
      discord_email: user.email ?? null,
      discord_avatar: discordAvatarUrl({ id: user.id, avatar: user.avatar ?? null }),
      provider: 'discord',
      last_login_at: new Date().toISOString(),
    },
  ];

  const res = await fetch(`${url}/rest/v1/users?on_conflict=id`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => null);
    const message =
      json && typeof json === 'object' && 'message' in json
        ? String((json as { message: string }).message)
        : 'Could not sync account to database';
    throw new Error(message);
  }
}

export async function completeDiscordCallback(
  searchParams: URLSearchParams,
): Promise<{ redirectTo: string }> {
  const err = searchParams.get('error');
  if (err) {
    throw new Error(err === 'access_denied' ? 'Discord authorization was cancelled.' : err);
  }

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  if (!code) throw new Error('Missing authorization code from Discord.');

  const expectedState = sessionStorage.getItem('fedora_dc_oauth_state');
  if (!expectedState || state !== expectedState) {
    throw new Error('Invalid login state. Please try again.');
  }

  const verifier = sessionStorage.getItem('fedora_dc_pkce_verifier');
  if (!verifier) throw new Error('Login session expired. Start again from sign up.');

  const postLogin =
    sessionStorage.getItem(DISCORD_POST_LOGIN_KEY) ||
    sessionStorage.getItem('fedora_post_login_redirect') ||
    '/dashboard';

  sessionStorage.removeItem('fedora_dc_oauth_state');
  sessionStorage.removeItem('fedora_dc_pkce_verifier');
  sessionStorage.removeItem(DISCORD_POST_LOGIN_KEY);

  const tok = await exchangeDiscordCode(code, verifier);
  const me = await fetchDiscordUser(tok.access_token!);

  const session: FedoraDiscordSession = {
    provider: 'discord',
    userId: String(me.id),
    user: {
      id: String(me.id),
      username: me.username ?? null,
      global_name: me.global_name ?? null,
      email: me.email ?? null,
      avatar_url: discordAvatarUrl({ id: me.id, avatar: me.avatar ?? null }),
    },
    issued_at: Date.now(),
  };

  writeDiscordSession(session);

  try {
    await syncDiscordUserToSupabase(me);
  } catch (syncErr) {
    console.warn('Supabase user sync failed:', syncErr);
  }

  return { redirectTo: postLogin.startsWith('/') ? postLogin : '/dashboard' };
}
